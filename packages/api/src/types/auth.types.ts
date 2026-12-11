export type AuthPlatform =
    | "RIDER_APP"
    | "DRIVER_APP"
    | "SUPER_ADMIN_WEB";

export type DevicePlatform =
    | "android"
    | "ios"
    | "web"
    | "windows"
    | "macos"
    | "linux";

export interface LoginRequest {
    email: string;
    password: string;
    authPlatform: AuthPlatform;
    devicePlatform: DevicePlatform;
}

export interface RefreshTokenRequest {
    authPlatform: AuthPlatform;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ConfirmForgotPasswordRequest {
    token: string;
    newPassword: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}
