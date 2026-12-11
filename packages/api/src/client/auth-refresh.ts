
import { API_TIMEOUT, AUTH_BASE_URL } from "../config/api.config";

type RefreshResponse = unknown;

let refreshPromise: Promise<RefreshResponse> | null = null;

async function performRefresh(): Promise<RefreshResponse> {
    const controller = new AbortController();

    const timeoutId = setTimeout(
        () => controller.abort(),
        API_TIMEOUT,
    );

    try {
        const response = await fetch(
            `${AUTH_BASE_URL}/refresh-token`,
            {
                method: "POST",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                },
                credentials: "include",
                signal: controller.signal,
                body: JSON.stringify({
                    authPlatform: "SUPER_ADMIN_WEB",
                }),
            },
        );

        if (!response.ok) {
            throw new Error("Session refresh failed.");
        }

        const contentType = response.headers.get("content-type");

        if (contentType?.includes("application/json")) {
            return await response.json();
        }

        return await response.text();
    } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
            throw new Error("Session refresh timed out.");
        }

        throw error;
    } finally {
        clearTimeout(timeoutId);
    }
}

export function refreshSession(): Promise<RefreshResponse> {
    if (!refreshPromise) {
        refreshPromise = performRefresh().finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}
