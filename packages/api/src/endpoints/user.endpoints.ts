import { API_BASE_URL } from "../config/api.config";


export const USER_ENDPOINTS = {
    GET_CURRENT_USER: `${API_BASE_URL}/user/me`,
    UPDATE_CURRENT_USER: `${API_BASE_URL}/user/me`,
} as const;
