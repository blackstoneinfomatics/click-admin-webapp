import { API_BASE_URL } from "../config/api.config";

export const VEHICLE_MODEL_BASE = `${API_BASE_URL}/admin/vehicles/models`;

export const VEHICLE_MODEL_ENDPOINTS = {
    LIST: VEHICLE_MODEL_BASE,
    CREATE: VEHICLE_MODEL_BASE,
    BY_ID: (id: string) => `${VEHICLE_MODEL_BASE}/${id}`,
    UPDATE: (id: string) => `${VEHICLE_MODEL_BASE}/${id}`,
    UPDATE_STATUS: (id: string) => `${VEHICLE_MODEL_BASE}/${id}/status`,
    DELETE: (id: string) => `${VEHICLE_MODEL_BASE}/${id}`,
} as const;