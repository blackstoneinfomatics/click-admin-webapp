import { API_BASE_URL } from "../config/api.config";

export const VEHICLE_MAKE_BASE = `${API_BASE_URL}/admin/vehicles/makes`;

export const VEHICLE_MAKE_ENDPOINTS = {
    LIST: VEHICLE_MAKE_BASE,
    CREATE: VEHICLE_MAKE_BASE,
    BY_ID: (id: string) => `${VEHICLE_MAKE_BASE}/${id}`,
    UPDATE: (id: string) => `${VEHICLE_MAKE_BASE}/${id}`,
    UPDATE_STATUS: (id: string) => `${VEHICLE_MAKE_BASE}/${id}/status`,
    DELETE: (id: string) => `${VEHICLE_MAKE_BASE}/${id}`,
} as const;