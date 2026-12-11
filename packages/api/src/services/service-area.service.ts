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

    /**
     * GET /service-areas/:id/boundary
     * Returns the current boundary + service points.
     */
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

    /** GET /service-areas/:id/boundary/history/:version */
    async getBoundaryVersion(
        id: string,
        version: number
    ): Promise<Envelope<BoundaryHistoryVersionDetail>> {
        return apiClient.get<Envelope<BoundaryHistoryVersionDetail>>(
            SERVICE_AREA_ENDPOINTS.BOUNDARY_HISTORY_VERSION(id, version)
        );
    },
    /** GET /service-areas/:id/operating-hours */
    async getOperatingHours(
        id: string
    ): Promise<Envelope<ServiceAreaOperatingHoursResponse>> {
        return apiClient.get<Envelope<ServiceAreaOperatingHoursResponse>>(
            SERVICE_AREA_ENDPOINTS.OPERATING_HOURS(id)
        );
    },

    /** PUT /service-areas/:id/operating-hours */
    async updateOperatingHours(
        id: string,
        payload: UpdateServiceAreaOperatingHoursPayload
    ): Promise<Envelope<ServiceAreaOperatingHoursResponse>> {
        return apiClient.put<Envelope<ServiceAreaOperatingHoursResponse>>(
            SERVICE_AREA_ENDPOINTS.OPERATING_HOURS(id),
            payload
        );
    },

};

//packages/api/src/services/service-area.service.ts