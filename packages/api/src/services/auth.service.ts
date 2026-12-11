
import { apiClient } from "../client/api-client";
import { refreshSession } from "../client/auth-refresh";
import { AUTH_ENDPOINTS } from "../endpoints/auth.endpoints";

import type {
    LoginRequest,
    ForgotPasswordRequest,
    ConfirmForgotPasswordRequest,
    ChangePasswordRequest,
} from "../types/auth.types";

export const authService = {
    login(payload: LoginRequest) {
        return apiClient.post<null>(
            AUTH_ENDPOINTS.LOGIN,
            payload,
        );
    },

    refreshToken() {
        return refreshSession();
    },

    changePassword(payload: ChangePasswordRequest) {
        return apiClient.post<null>(
            AUTH_ENDPOINTS.CHANGE_PASSWORD,
            payload,
        );
    },

    forgotPassword(payload: ForgotPasswordRequest) {
        return apiClient.post<null>(
            AUTH_ENDPOINTS.FORGOT_PASSWORD,
            payload,
        );
    },

    confirmForgotPassword(
        payload: ConfirmForgotPasswordRequest,
    ) {
        return apiClient.post<null>(
            AUTH_ENDPOINTS.CONFIRM_FORGOT_PASSWORD,
            payload,
        );
    },

    logout() {
        return apiClient.post<null>(
            AUTH_ENDPOINTS.LOGOUT,
        );
    },

    logoutAll() {
        return apiClient.post<null>(
            AUTH_ENDPOINTS.LOGOUT_ALL,
        );
    },
};
