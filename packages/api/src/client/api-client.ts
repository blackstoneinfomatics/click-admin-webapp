import { API_BASE_URL, API_TIMEOUT } from "../config/api.config";
import { requestInterceptor } from "./interceptors/request.interceptor";
import { responseInterceptor } from "./interceptors/response.interceptor";
import { ApiError } from "./api-error";
import { refreshSession } from "./auth-refresh";
import type { ApiRequestOptions } from "./api-types";

const SESSION_EXPIRED_EVENT = "auth:session-expired";

function isAuthEndpoint(url: string): boolean {
    return (
        url.includes("/authentication/email-password-login") ||
        url.includes("/authentication/refresh-token") ||
        url.includes("/authentication/forgot-password") ||
        url.includes("/authentication/forgot-password/confirm")
    );
}

function notifySessionExpired(): void {
    if (typeof window === "undefined") {
        return;
    }
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    if (window.location.pathname !== "/login") {
        window.location.assign("/login");
    }
}

async function request<T>(
    url: string,
    options: ApiRequestOptions = {},
    hasRetried = false,
): Promise<T> {
    // Prepend base URL if the caller passed a relative path
    const fullUrl = url.startsWith("http") ? url : `${API_BASE_URL}${url}`;

    // 🚨 TEMP DEBUG: This will print the EXACT URL in your console
    console.log("🌐 [apiClient] Fetching:", fullUrl);

    const { timeout = API_TIMEOUT, ...fetchOptions } = options;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const configuredOptions = requestInterceptor({
            ...fetchOptions,
            signal: controller.signal,
        });

        // 🚨 TEMP DEBUG: Log the headers being sent
        console.log("📦 [apiClient] Headers:", configuredOptions.headers);

        const response = await fetch(fullUrl, configuredOptions);

        return await responseInterceptor<T>(response);
    } catch (error) {
        const isUnauthorized =
            error instanceof ApiError && error.status === 401;

        if (isUnauthorized && !hasRetried && !isAuthEndpoint(url)) {
            try {
                await refreshSession();
                return await request<T>(url, options, true);
            } catch {
                notifySessionExpired();
                throw new Error("Your session has expired. Please log in again.");
            }
        }

        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

export const apiClient = {
    get<T>(url: string, options?: ApiRequestOptions) {
        return request<T>(url, {
            ...options,
            method: "GET",
        });
    },

    post<T>(url: string, body?: unknown, options?: ApiRequestOptions) {
        return request<T>(url, {
            ...options,
            method: "POST",
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    },

    put<T>(url: string, body?: unknown, options?: ApiRequestOptions) {
        return request<T>(url, {
            ...options,
            method: "PUT",
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    },

    patch<T>(url: string, body?: unknown, options?: ApiRequestOptions) {
        return request<T>(url, {
            ...options,
            method: "PATCH",
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    },

    delete<T>(url: string, options?: ApiRequestOptions) {
        return request<T>(url, {
            ...options,
            method: "DELETE",
        });
    },
};