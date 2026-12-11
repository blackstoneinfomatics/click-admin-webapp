
export function requestInterceptor(
    options: RequestInit = {},
): RequestInit {
    const headers = new Headers(options.headers);

    if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    headers.set("Accept", "application/json");

    return {
        ...options,
        headers,
        credentials: "include",
    };
}
