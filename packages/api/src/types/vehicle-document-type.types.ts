export type VehicleMasterStatus = "ACTIVE" | "INACTIVE";

export interface VehicleDocumentType {
    id: string;
    name: string;
    code: string;
    description?: string;
    isMandatory?: boolean;
    requiresExpiry?: boolean;
    status: VehicleMasterStatus;
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string | null;
    createdBy?: string;
    updatedBy?: string;
}

export interface CreateVehicleDocumentTypePayload {
    name: string;
    code: string;
    description?: string;
    isMandatory?: boolean;
    requiresExpiry?: boolean;
}

export interface UpdateVehicleDocumentTypePayload {
    name?: string;
    description?: string;
    isMandatory?: boolean;
    requiresExpiry?: boolean;
}

export interface UpdateVehicleDocumentTypeStatusPayload {
    status: VehicleMasterStatus;
}

export interface ListVehicleDocumentTypesQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: VehicleMasterStatus;
    isMandatory?: boolean;
    requiresExpiry?: boolean;
    sortBy?: "createdAt" | "updatedAt" | "name" | "code";
    sortOrder?: "asc" | "desc";
}