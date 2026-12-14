import { apiClient } from "../client/api-client";
import { VEHICLE_MODEL_ENDPOINTS } from "../endpoints/vehicle-model.endpoints";
import type {
    VehicleModel,
    CreateVehicleModelPayload,
    UpdateVehicleModelPayload,
    UpdateVehicleModelStatusPayload,
    ListVehicleModelsQuery,
} from "../types/vehicle-model.types";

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
        items: VehicleModel[];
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

function buildQueryString(query?: ListVehicleModelsQuery): string {
    const p = new URLSearchParams();
    p.append("page", String(query?.page ?? 1));
    p.append("limit", String(query?.limit ?? 10));

    if (query?.search?.trim()) p.append("search", query.search.trim());
    if (query?.status) p.append("status", query.status);
    if (query?.vehicleMakeId) p.append("vehicleMakeId", query.vehicleMakeId);
    if (query?.vehicleTypeId) p.append("vehicleTypeId", query.vehicleTypeId);
    if (query?.sortBy) p.append("sortBy", query.sortBy);
    if (query?.sortOrder) p.append("sortOrder", query.sortOrder);

    return `?${p.toString()}`;
}

export const vehicleModelService = {
    async list(query?: ListVehicleModelsQuery): Promise<ListEnvelope> {
        return apiClient.get<ListEnvelope>(
            `${VEHICLE_MODEL_ENDPOINTS.LIST}${buildQueryString(query)}`
        );
    },

    async getById(id: string): Promise<Envelope<VehicleModel>> {
        return apiClient.get<Envelope<VehicleModel>>(
            VEHICLE_MODEL_ENDPOINTS.BY_ID(id)
        );
    },

    async create(payload: CreateVehicleModelPayload): Promise<Envelope<VehicleModel>> {
        return apiClient.post<Envelope<VehicleModel>>(
            VEHICLE_MODEL_ENDPOINTS.CREATE,
            payload
        );
    },

    async update(id: string, payload: UpdateVehicleModelPayload): Promise<Envelope<VehicleModel>> {
        return apiClient.patch<Envelope<VehicleModel>>(
            VEHICLE_MODEL_ENDPOINTS.UPDATE(id),
            payload
        );
    },

    async updateStatus(id: string, payload: UpdateVehicleModelStatusPayload): Promise<Envelope<VehicleModel>> {
        return apiClient.patch<Envelope<VehicleModel>>(
            VEHICLE_MODEL_ENDPOINTS.UPDATE_STATUS(id),
            payload
        );
    },

    async archive(id: string): Promise<Envelope<VehicleModel>> {
        return apiClient.delete<Envelope<VehicleModel>>(
            VEHICLE_MODEL_ENDPOINTS.DELETE(id)
        );
    },
};