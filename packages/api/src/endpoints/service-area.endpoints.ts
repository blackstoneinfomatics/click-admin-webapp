import { API_BASE_URL } from "../config/api.config";

export const SERVICE_AREA_BASE = `${API_BASE_URL}/service-areas`;

export const SERVICE_AREA_ENDPOINTS = {
    LIST: SERVICE_AREA_BASE,
    CREATE: SERVICE_AREA_BASE,
    BY_ID: (id: string) => `${SERVICE_AREA_BASE}/${id}`,
    UPDATE: (id: string) => `${SERVICE_AREA_BASE}/${id}`,
    UPDATE_STATUS: (id: string, status: "ACTIVE" | "INACTIVE") =>
        `${SERVICE_AREA_BASE}/${id}/status/${status}`,
    UPDATE_BOUNDARY: (id: string) => `${SERVICE_AREA_BASE}/${id}/boundary`,
    GET_BOUNDARY: (id: string) => `${SERVICE_AREA_BASE}/${id}/boundary`,
    DELETE: (id: string) => `${SERVICE_AREA_BASE}/${id}`,
    BOUNDARY_HISTORY: (id: string) => `${SERVICE_AREA_BASE}/${id}/boundary/history`,
    BOUNDARY_HISTORY_VERSION: (id: string, version: number) =>
        `${SERVICE_AREA_BASE}/${id}/boundary/history/${version}`,
    OPERATING_HOURS: (id: string) =>
        `${SERVICE_AREA_BASE}/${id}/operating-hours`,
} as const;

//packages/api/src/endpoints/service-area.endpoints.ts