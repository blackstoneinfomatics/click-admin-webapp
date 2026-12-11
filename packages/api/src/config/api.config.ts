export const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1"
).replace(/\/$/, "");

export const API_TIMEOUT = 15000;

export const AUTH_BASE_URL = `${API_BASE_URL}/authentication`;