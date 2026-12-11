
export interface ApiRequestOptions extends RequestInit {
    timeout?: number;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
}
