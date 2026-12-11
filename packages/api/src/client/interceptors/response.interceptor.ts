
import { ApiError } from "../api-error";

export async function responseInterceptor<T>(
    response: Response,
): Promise<T> {
    const contentType = response.headers.get("content-type");

    const result = contentType?.includes("application/json")
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        const message =
            typeof result === "object" &&
                result !== null &&
                "message" in result
                ? String(result.message)
                : response.statusText || "Something went wrong";

        throw new ApiError(
            message,
            response.status,
            result,
        );
    }

    return result as T;
}
