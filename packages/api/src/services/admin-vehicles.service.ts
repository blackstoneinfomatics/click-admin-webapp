import { apiClient } from "../client/api-client";
import { ADMIN_VEHICLES_ENDPOINT } from "../endpoints/admin-vehicle.endpoints";
import type {
    AdminVehiclesListResponse,
    ListAdminVehiclesQuery,
    CreateAdminVehiclePayload,
    CreateAdminVehicleResponse,
    UpdateAdminVehiclePayload,
    UpdateAdminVehicleResponse,
} from "../types/admin-vehicle.types";

export const adminVehiclesService = {
    create(payload: CreateAdminVehiclePayload): Promise<CreateAdminVehicleResponse> {
        return apiClient.post<CreateAdminVehicleResponse>(
            ADMIN_VEHICLES_ENDPOINT,
            payload,
        );
    },

    update(
        vehicleId: string,
        payload: UpdateAdminVehiclePayload,
    ): Promise<UpdateAdminVehicleResponse> {
        return apiClient.patch<UpdateAdminVehicleResponse>(
            `${ADMIN_VEHICLES_ENDPOINT}/${vehicleId}`,
            payload,
        );
    },

    list(query: ListAdminVehiclesQuery): Promise<AdminVehiclesListResponse> {
        const params = new URLSearchParams({
            page: String(query.page ?? 1),
            limit: String(query.limit ?? 10),
            ownerType: query.ownerType,
        });

        return apiClient.get<AdminVehiclesListResponse>(
            `${ADMIN_VEHICLES_ENDPOINT}?${params.toString()}`,
        );
    },
};
