import { API_BASE_URL } from "../config/api.config";

export const VEHICLE_DOCUMENT_TYPE_BASE = `${API_BASE_URL}/admin/vehicles/document-types`;

export const VEHICLE_DOCUMENT_TYPE_ENDPOINTS = {
    LIST: VEHICLE_DOCUMENT_TYPE_BASE,
    CREATE: VEHICLE_DOCUMENT_TYPE_BASE,
    BY_ID: (id: string) => `${VEHICLE_DOCUMENT_TYPE_BASE}/${id}`,
    UPDATE: (id: string) => `${VEHICLE_DOCUMENT_TYPE_BASE}/${id}`,
    UPDATE_STATUS: (id: string) => `${VEHICLE_DOCUMENT_TYPE_BASE}/${id}/status`,
    DELETE: (id: string) => `${VEHICLE_DOCUMENT_TYPE_BASE}/${id}`,
} as const;