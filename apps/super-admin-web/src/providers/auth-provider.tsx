
"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import {
    authService,
    userService,
    type UserProfile,
} from "@click-bike-service/api";

export type AuthUser = {
    id: string;
    email: string;
    name: string;
    role: string;
    avatarUrl: string | null;
};

type AuthContextType = {
    user: AuthUser | null;
    isAuthenticated: boolean;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    forgotPassword: (email: string) => Promise<string>;
    resetPassword: (token: string, password: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(
    undefined,
);

function mapUserProfile(profile: UserProfile): AuthUser {
    return {
        id: profile.id,
        email: profile.email,
        name: profile.displayName,
        role: profile.role?.name ?? "Super Admin",
        avatarUrl: profile.avatarUrl,
    };
}

async function fetchCurrentUser(): Promise<AuthUser> {
    const response = await userService.getCurrentUser();

    return mapUserProfile(response.data);
}

export function AuthProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    // Restore the session when the application starts.
    useEffect(() => {
        let mounted = true;

        async function restoreSession() {
            try {
                await authService.refreshToken();

                const currentUser = await fetchCurrentUser();

                if (mounted) {
                    setUser(currentUser);
                    setIsAuthenticated(true);
                }
            } catch {
                if (mounted) {
                    setUser(null);
                    setIsAuthenticated(false);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        function handleSessionExpired() {
            setUser(null);
            setIsAuthenticated(false);
        }

        window.addEventListener(
            "auth:session-expired",
            handleSessionExpired,
        );

        void restoreSession();

        return () => {
            mounted = false;

            window.removeEventListener(
                "auth:session-expired",
                handleSessionExpired,
            );
        };
    }, []);

    // Login
    const login = useCallback(
        async (email: string, password: string) => {
            await authService.login({
                email: email.trim(),
                password,
                authPlatform: "SUPER_ADMIN_WEB",
                devicePlatform: "web",
            });

            const currentUser = await fetchCurrentUser();

            setUser(currentUser);
            setIsAuthenticated(true);
        },
        [],
    );

    // Logout
    const logout = useCallback(async () => {
        try {
            await authService.logout();
        } finally {
            setUser(null);
            setIsAuthenticated(false);
        }
    }, []);

    // Forgot password
    const forgotPassword = useCallback(
        async (email: string) => {
            await authService.forgotPassword({
                email: email.trim(),
            });

            return "If an account exists for this email, password reset instructions will be sent.";
        },
        [],
    );

    // Reset password
    const resetPassword = useCallback(
        async (token: string, password: string) => {
            await authService.confirmForgotPassword({
                token,
                newPassword: password,
            });
        },
        [],
    );

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                loading,
                login,
                logout,
                forgotPassword,
                resetPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider.",
        );
    }

    return context;
}
