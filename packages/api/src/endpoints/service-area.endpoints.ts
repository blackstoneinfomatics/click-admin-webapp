import { API_BASE_URL } from "../config/api.config";

/**
 * All service-area admin endpoints live under /admin/service-areas.
 * If the backend ever splits (some routes under /service-areas),
 * only SERVICE_AREA_ADMIN_BASE or SERVICE_AREA_BASE needs to change.
 */
export const SERVICE_AREA_ADMIN_BASE = `${API_BASE_URL}/admin/service-areas`;

/**
 * Kept as an alias for backward-compat imports.
 * Points to the admin base — safe because every endpoint below uses it.
 */
export const SERVICE_AREA_BASE = SERVICE_AREA_ADMIN_BASE;

export const SERVICE_AREA_ENDPOINTS = {
    // ── CRUD ────────────────────────────────────────────────────
    LIST: SERVICE_AREA_ADMIN_BASE,
    CREATE: SERVICE_AREA_ADMIN_BASE,
    BY_ID: (id: string) => `${SERVICE_AREA_ADMIN_BASE}/${id}`,
    UPDATE: (id: string) => `${SERVICE_AREA_ADMIN_BASE}/${id}`,
    UPDATE_STATUS: (id: string, status: "ACTIVE" | "INACTIVE") =>
        `${SERVICE_AREA_ADMIN_BASE}/${id}/status/${status}`,
    DELETE: (id: string) => `${SERVICE_AREA_ADMIN_BASE}/${id}`,

    // ── Boundary ────────────────────────────────────────────────
    UPDATE_BOUNDARY: (id: string) => `${SERVICE_AREA_ADMIN_BASE}/${id}/boundary`,
    GET_BOUNDARY: (id: string) => `${SERVICE_AREA_ADMIN_BASE}/${id}/boundary`,
    BOUNDARY_HISTORY: (id: string) =>
        `${SERVICE_AREA_ADMIN_BASE}/${id}/boundary/history`,
    BOUNDARY_HISTORY_VERSION: (id: string, version: number) =>
        `${SERVICE_AREA_ADMIN_BASE}/${id}/boundary/history/${version}`,

    // ── Operating Hours ─────────────────────────────────────────
    OPERATING_HOURS: (id: string) =>
        `${SERVICE_AREA_ADMIN_BASE}/${id}/operating-hours`,

    // ── Overrides (Holidays / Emergency Closures) ──────────────
    OVERRIDES: (id: string) =>
        `${SERVICE_AREA_ADMIN_BASE}/${id}/overrides`,
    OVERRIDE_BY_ID: (id: string, overrideId: string) =>
        `${SERVICE_AREA_ADMIN_BASE}/${id}/overrides/${overrideId}`,
} as const;
//service-area.endpoints.ts