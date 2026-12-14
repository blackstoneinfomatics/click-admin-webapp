export type VehicleTypeStatus = "ACTIVE" | "INACTIVE" | "DRAFT";

export interface VehicleTypeRecord {
    id: string;
    name: string;
    code: string;
    description: string;
    passengerCapacity: number;
    status: VehicleTypeStatus;
    createdById: string;
    updatedById: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
}

export interface ListVehicleTypesQuery {
    page?: number;
    limit?: number;
}

export interface CreateVehicleTypePayload {
    name: string;
    description: string;
    passengerCapacity: number;
}

export interface UpdateVehicleTypePayload {
    name: string;
    description: string;
    passengerCapacity: number;
}

export interface VehicleTypeResponse {
    success: boolean;
    message: string;
    data: VehicleTypeRecord;
    timestamp: string;
}

export interface VehicleTypesListResponse {
    success: boolean;
    message: string;
    data: {
        items: VehicleTypeRecord[];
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
