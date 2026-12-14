import { apiClient } from "../client/api-client";
import {
    VEHICLE_TYPE_BY_ID_ENDPOINT,
    VEHICLE_TYPE_STATUS_ENDPOINT,
    VEHICLE_TYPES_ENDPOINT,
} from "../endpoints/vehicle.endpoints";
import type {
    CreateVehicleTypePayload,
    ListVehicleTypesQuery,
    UpdateVehicleTypePayload,
    VehicleTypeResponse,
    VehicleTypesListResponse,
} from "../types/vehicle.types";

export const vehiclesService = {
    getTypeById(id: string): Promise<VehicleTypeResponse> {
        return apiClient.get<VehicleTypeResponse>(VEHICLE_TYPE_BY_ID_ENDPOINT(id));
    },

    updateType(
        id: string,
        payload: UpdateVehicleTypePayload,
    ): Promise<VehicleTypeResponse> {
        return apiClient.patch<VehicleTypeResponse>(
            VEHICLE_TYPE_BY_ID_ENDPOINT(id),
            payload,
        );
    },

    updateTypeStatus(
        id: string,
        status: "ACTIVE" | "INACTIVE",
    ): Promise<VehicleTypeResponse> {
        return apiClient.patch<VehicleTypeResponse>(
            VEHICLE_TYPE_STATUS_ENDPOINT(id),
            { status },
        );
    },

    createType(payload: CreateVehicleTypePayload): Promise<VehicleTypeResponse> {
        return apiClient.post<VehicleTypeResponse>(VEHICLE_TYPES_ENDPOINT, payload);
    },

    listTypes(query: ListVehicleTypesQuery = {}): Promise<VehicleTypesListResponse> {
        const params = new URLSearchParams();
        if (query.page !== undefined) params.set("page", String(query.page));
        if (query.limit !== undefined) params.set("limit", String(query.limit));
        const queryString = params.toString();
        const url = queryString
            ? `${VEHICLE_TYPES_ENDPOINT}?${queryString}`
            : VEHICLE_TYPES_ENDPOINT;

        return apiClient.get<VehicleTypesListResponse>(url);
    },
};
