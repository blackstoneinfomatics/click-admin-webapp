import { apiClient } from "../client/api-client";
import { VEHICLE_MAKE_ENDPOINTS } from "../endpoints/vehicle-make.endpoints";
import type {
    VehicleMake,
    CreateVehicleMakePayload,
    UpdateVehicleMakePayload,
    UpdateVehicleMakeStatusPayload,
    ListVehicleMakesQuery,
} from "../types/vehicle-make.types";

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
        items: VehicleMake[];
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

function buildQueryString(query?: ListVehicleMakesQuery): string {
    const p = new URLSearchParams();
    // ALWAYS include pagination — prevents 400 on DTOs that require them
    p.append("page", String(query?.page ?? 1));
    p.append("limit", String(query?.limit ?? 10));

    if (query?.search?.trim()) p.append("search", query.search.trim());
    if (query?.status) p.append("status", query.status);
    if (query?.sortBy) p.append("sortBy", query.sortBy);
    if (query?.sortOrder) p.append("sortOrder", query.sortOrder);

    return `?${p.toString()}`;
}

export const vehicleMakeService = {
    async list(query?: ListVehicleMakesQuery): Promise<ListEnvelope> {
        return apiClient.get<ListEnvelope>(
            `${VEHICLE_MAKE_ENDPOINTS.LIST}${buildQueryString(query)}`
        );
    },

    async getById(id: string): Promise<Envelope<VehicleMake>> {
        return apiClient.get<Envelope<VehicleMake>>(
            VEHICLE_MAKE_ENDPOINTS.BY_ID(id)
        );
    },

    async create(payload: CreateVehicleMakePayload): Promise<Envelope<VehicleMake>> {
        return apiClient.post<Envelope<VehicleMake>>(
            VEHICLE_MAKE_ENDPOINTS.CREATE,
            payload
        );
    },

    async update(id: string, payload: UpdateVehicleMakePayload): Promise<Envelope<VehicleMake>> {
        return apiClient.patch<Envelope<VehicleMake>>(
            VEHICLE_MAKE_ENDPOINTS.UPDATE(id),
            payload
        );
    },

    async updateStatus(id: string, payload: UpdateVehicleMakeStatusPayload): Promise<Envelope<VehicleMake>> {
        return apiClient.patch<Envelope<VehicleMake>>(
            VEHICLE_MAKE_ENDPOINTS.UPDATE_STATUS(id),
            payload
        );
    },

    async archive(id: string): Promise<Envelope<VehicleMake>> {
        return apiClient.delete<Envelope<VehicleMake>>(
            VEHICLE_MAKE_ENDPOINTS.DELETE(id)
        );
    },
};