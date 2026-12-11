// packages/api/src/services/service-area.service.ts
import { apiClient } from "../client/api-client";
import { SERVICE_AREA_ENDPOINTS } from "../endpoints/service-area.endpoints";
import type {
    ServiceAreaRecord,
    ServiceAreaBoundaryResponse,
    CreateServiceAreaPayload,
    UpdateServiceAreaPayload,
    UpdateBoundaryPayload,
    ListServiceAreasQuery,
    ListBoundaryHistoryQuery,
    BoundaryHistoryListResponse,
    BoundaryHistoryVersionDetail,
    ServiceAreaOperatingHoursResponse,
    UpdateServiceAreaOperatingHoursPayload,
    // ── Overrides ──
    ServiceAreaOverride,
    CreateServiceAreaOverridePayload,
    UpdateServiceAreaOverridePayload,
    ListServiceAreaOverridesQuery,
    ListServiceAreaOverridesResponse,
} from "../types/service-area.types";

interface Envelope<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp: string;
}

interface ListEnvelope {
    success: boolean;
    message: string;
    data: {
        items: ServiceAreaRecord[];
        meta: {
            totalItems: number;
            itemCount: number;
            itemsPerPage: number;
            totalPages: number;
            currentPage: number;
            hasNextPage: boolean;
            hasPreviousPage: boolean;
            nextPage: number | null;
            previousPage: number | null;
        };
    };
    timestamp: string;
}

function buildQueryString(query?: ListServiceAreasQuery): string {
    if (!query) return "";
    const params = new URLSearchParams();
    if (query.page !== undefined) params.append("page", String(query.page));
    if (query.limit !== undefined) params.append("limit", String(query.limit));
    if (query.search?.trim()) params.append("search", query.search.trim());
    if (query.status && query.status !== "ALL") params.append("status", query.status);
    if (query.countryCode?.trim()) params.append("countryCode", query.countryCode.trim());
    if (query.state?.trim()) params.append("state", query.state.trim());
    if (query.city?.trim()) params.append("city", query.city.trim());
    if (query.sortBy) params.append("sortBy", query.sortBy);
    if (query.sortOrder) params.append("sortOrder", query.sortOrder);
    const qs = params.toString();
    return qs ? `?${qs}` : "";
}

function buildOverridesQueryString(query?: ListServiceAreaOverridesQuery): string {
    if (!query) return "";
    const p = new URLSearchParams();
    if (query.page !== undefined) p.append("page", String(query.page));
    if (query.limit !== undefined) p.append("limit", String(query.limit));
    if (query.type) p.append("type", query.type);
    if (query.source) p.append("source", query.source);
    if (query.from) p.append("from", query.from);
    if (query.to) p.append("to", query.to);
    if (query.sortBy) p.append("sortBy", query.sortBy);
    if (query.sortOrder) p.append("sortOrder", query.sortOrder);
    const s = p.toString();
    return s ? `?${s}` : "";
}

export const serviceAreaService = {
    async list(query?: ListServiceAreasQuery): Promise<ListEnvelope> {
        return apiClient.get<ListEnvelope>(
            `${SERVICE_AREA_ENDPOINTS.LIST}${buildQueryString(query)}`
        );
    },

    async getById(id: string): Promise<Envelope<ServiceAreaRecord>> {
        return apiClient.get<Envelope<ServiceAreaRecord>>(
            SERVICE_AREA_ENDPOINTS.BY_ID(id)
        );
    },

    async create(payload: CreateServiceAreaPayload): Promise<Envelope<ServiceAreaRecord>> {
        return apiClient.post<Envelope<ServiceAreaRecord>>(
            SERVICE_AREA_ENDPOINTS.CREATE,
            payload
        );
    },

    async update(id: string, payload: UpdateServiceAreaPayload): Promise<Envelope<ServiceAreaRecord>> {
        return apiClient.patch<Envelope<ServiceAreaRecord>>(
            SERVICE_AREA_ENDPOINTS.UPDATE(id),
            payload
        );
    },

    async updateStatus(id: string, status: "ACTIVE" | "INACTIVE"): Promise<Envelope<ServiceAreaRecord>> {
        return apiClient.patch<Envelope<ServiceAreaRecord>>(
            SERVICE_AREA_ENDPOINTS.UPDATE_STATUS(id, status)
        );
    },

    async getBoundary(id: string): Promise<Envelope<ServiceAreaBoundaryResponse>> {
        return apiClient.get<Envelope<ServiceAreaBoundaryResponse>>(
            SERVICE_AREA_ENDPOINTS.GET_BOUNDARY(id)
        );
    },

    async updateBoundary(id: string, payload: UpdateBoundaryPayload): Promise<Envelope<ServiceAreaRecord>> {
        return apiClient.patch<Envelope<ServiceAreaRecord>>(
            SERVICE_AREA_ENDPOINTS.UPDATE_BOUNDARY(id),
            payload
        );
    },

    async archive(id: string): Promise<Envelope<ServiceAreaRecord>> {
        return apiClient.delete<Envelope<ServiceAreaRecord>>(
            SERVICE_AREA_ENDPOINTS.DELETE(id)
        );
    },

    async getBoundaryHistory(
        id: string,
        query?: ListBoundaryHistoryQuery
    ): Promise<Envelope<BoundaryHistoryListResponse>> {
        const qs = query
            ? (() => {
                const p = new URLSearchParams();
                if (query.page !== undefined) p.append("page", String(query.page));
                if (query.limit !== undefined) p.append("limit", String(query.limit));
                const s = p.toString();
                return s ? `?${s}` : "";
            })()
            : "";
        return apiClient.get<Envelope<BoundaryHistoryListResponse>>(
            `${SERVICE_AREA_ENDPOINTS.BOUNDARY_HISTORY(id)}${qs}`
        );
    },

    async getBoundaryVersion(
        id: string,
        version: number
    ): Promise<Envelope<BoundaryHistoryVersionDetail>> {
        return apiClient.get<Envelope<BoundaryHistoryVersionDetail>>(
            SERVICE_AREA_ENDPOINTS.BOUNDARY_HISTORY_VERSION(id, version)
        );
    },

    async getOperatingHours(
        id: string
    ): Promise<Envelope<ServiceAreaOperatingHoursResponse>> {
        return apiClient.get<Envelope<ServiceAreaOperatingHoursResponse>>(
            SERVICE_AREA_ENDPOINTS.OPERATING_HOURS(id)
        );
    },

    async updateOperatingHours(
        id: string,
        payload: UpdateServiceAreaOperatingHoursPayload
    ): Promise<Envelope<ServiceAreaOperatingHoursResponse>> {
        return apiClient.put<Envelope<ServiceAreaOperatingHoursResponse>>(
            SERVICE_AREA_ENDPOINTS.OPERATING_HOURS(id),
            payload
        );
    },

    // ── Overrides (Holidays / Emergency Closures) ─────────────────────

    /** GET /admin/service-areas/:id/overrides */
    async listOverrides(
        id: string,
        query?: ListServiceAreaOverridesQuery
    ): Promise<Envelope<ListServiceAreaOverridesResponse>> {
        return apiClient.get<Envelope<ListServiceAreaOverridesResponse>>(
            `${SERVICE_AREA_ENDPOINTS.OVERRIDES(id)}${buildOverridesQueryString(query)}`
        );
    },

    /** GET /admin/service-areas/:id/overrides/:overrideId */
    async getOverride(
        id: string,
        overrideId: string
    ): Promise<Envelope<ServiceAreaOverride>> {
        return apiClient.get<Envelope<ServiceAreaOverride>>(
            SERVICE_AREA_ENDPOINTS.OVERRIDE_BY_ID(id, overrideId)
        );
    },

    /** POST /admin/service-areas/:id/overrides */
    async createOverride(
        id: string,
        payload: CreateServiceAreaOverridePayload
    ): Promise<Envelope<ServiceAreaOverride>> {
        return apiClient.post<Envelope<ServiceAreaOverride>>(
            SERVICE_AREA_ENDPOINTS.OVERRIDES(id),
            payload
        );
    },

    /** PATCH /admin/service-areas/:id/overrides/:overrideId */
    async updateOverride(
        id: string,
        overrideId: string,
        payload: UpdateServiceAreaOverridePayload
    ): Promise<Envelope<ServiceAreaOverride>> {
        return apiClient.patch<Envelope<ServiceAreaOverride>>(
            SERVICE_AREA_ENDPOINTS.OVERRIDE_BY_ID(id, overrideId),
            payload
        );
    },

    /** DELETE /admin/service-areas/:id/overrides/:overrideId */
    async deleteOverride(
        id: string,
        overrideId: string
    ): Promise<Envelope<{ id: string }>> {
        return apiClient.delete<Envelope<{ id: string }>>(
            SERVICE_AREA_ENDPOINTS.OVERRIDE_BY_ID(id, overrideId)
        );
    },
};