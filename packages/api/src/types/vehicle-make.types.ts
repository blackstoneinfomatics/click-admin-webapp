export type VehicleMasterStatus = "ACTIVE" | "INACTIVE";

export interface VehicleMake {
    id: string;
    name: string;
    code: string;            // present in GET response, read-only
    description?: string;
    status: VehicleMasterStatus;
    createdById?: string;
    updatedById?: string | null;
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string | null;
}

/**
 * CreateVehicleMakeDto does NOT include `code`.
 * The backend generates it from the name.
 */
export interface CreateVehicleMakePayload {
    name: string;
    description?: string;
}

export interface UpdateVehicleMakePayload {
    name?: string;
    description?: string;
}

export interface UpdateVehicleMakeStatusPayload {
    status: VehicleMasterStatus;
}

export interface ListVehicleMakesQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: VehicleMasterStatus;
    sortBy?: "createdAt" | "updatedAt" | "name" | "code";
    sortOrder?: "asc" | "desc";
}