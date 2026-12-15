"use client";

import { useState, useRef, useEffect, useSyncExternalStore } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import Loader from "@/components/shared/loader";
import { IconArrowLeft } from "@tabler/icons-react";

const pageTitles: Record<string, string> = {
    "/dashboard": "Dashboard",
    "/services": "Services",
    "/riders": "Riders",
    "/drivers": "Drivers",
    "/vehicles/dashboard": "Vehicle Dashboard",
    "/vehicles/master": "Vehicle Master",
    "/vehicles/operation": "Vehicle Operation",
    "/vehicles": "Vehicles",
    "/rides": "Rides",
    "/subscriptions": "Subscriptions",
    "/payments": "Payments",
    "/pricing": "Pricing",
    "/reports": "Reports",
    "/settings": "Settings",
    "/profile": "My Profile",
};

function subscribeToHistory(onChange: () => void) {
    window.addEventListener("popstate", onChange);
    window.addEventListener("pageshow", onChange);
    return () => {
        window.removeEventListener("popstate", onChange);
        window.removeEventListener("pageshow", onChange);
    };
}

function getHistorySnapshot() {
    return window.history.length > 1;
}

function getServerHistorySnapshot() {
    return false;
}

export default function Header() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [loggingOut, setLoggingOut] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const canGoBack = useSyncExternalStore(
        subscribeToHistory,
        getHistorySnapshot,
        getServerHistorySnapshot
    );
    const profileRef = useRef<HTMLDivElement>(null);
    const showBackButton =
        canGoBack &&
        !["/vehicles/dashboard", "/vehicles/master", "/vehicles/operation"].includes(pathname);

    // Get dynamic title based on current path
    const currentTitle = Object.entries(pageTitles).find(
        ([path]) => pathname === path || pathname.startsWith(`${path}/`)
    )?.[1] || "Dashboard";

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setProfileOpen(false);
            }
        }
        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") setProfileOpen(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const handleLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        try {
            await logout();
            router.replace("/login");
            router.refresh();
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoggingOut(false);
        }
    };

    const initials = (user?.name || "Administrator")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    return (
        <header className="fixed left-0 right-0 top-0 z-30 flex h-16 items-center justify-between bg-[#0B1120]/80 px-6 backdrop-blur-md md:left-64 border-b border-slate-800/50">

            {/* Left Side: Back Button & Title */}
            <div className="flex items-center gap-4">
                {showBackButton && (
                    <button
                        onClick={() => router.back()}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800/50 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                        title="Go back"
                        aria-label="Go back"
                    >
                        <IconArrowLeft className="h-5 w-5" stroke={2} />
                    </button>
                )}
                <h2 className="text-xl font-semibold text-white">
                    {currentTitle}
                </h2>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
                <div className="relative" ref={profileRef}>
                    <button
                        type="button"
                        onClick={() => setProfileOpen((prev) => !prev)}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-sm font-semibold text-white transition hover:ring-2 hover:ring-indigo-400/50"
                    >
                        {initials || "A"}
                    </button>

                    {profileOpen && (
                        <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl bg-[#1E293B] shadow-2xl ring-1 ring-slate-700">
                            <div className="border-b border-slate-700 px-4 py-3">
                                <p className="text-sm font-semibold text-white">{user?.name || "Administrator"}</p>
                                <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                            </div>
                            <div className="p-2">
                                <button
                                    onClick={() => { setProfileOpen(false); router.push("/profile"); }}
                                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-800"
                                >
                                    My Profile
                                </button>
                                <button
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                                >
                                    {loggingOut ? (
                                        <Loader label="Logging out..." size="sm" inline />
                                    ) : (
                                        "Logout"
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}