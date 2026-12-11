
import { AUTH_BASE_URL } from "../config/api.config";

export const AUTH_ENDPOINTS = {
    LOGIN: `${AUTH_BASE_URL}/email-password-login`,
    REFRESH_TOKEN: `${AUTH_BASE_URL}/refresh-token`,
    CHANGE_PASSWORD: `${AUTH_BASE_URL}/change-password`,
    FORGOT_PASSWORD: `${AUTH_BASE_URL}/forgot-password`,
    CONFIRM_FORGOT_PASSWORD: `${AUTH_BASE_URL}/forgot-password/confirm`,
    LOGOUT: `${AUTH_BASE_URL}/logout`,
    LOGOUT_ALL: `${AUTH_BASE_URL}/logout-all`,
} as const;


