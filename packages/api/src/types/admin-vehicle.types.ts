export type AdminVehicleOwnerType = "DRIVER" | "COMPANY";

export interface AdminVehiclePerson {
    id: string;
    userCode: string;
    firstName: string;
    lastName: string;
    phoneNumber?: string;
}

export interface AdminVehicleModel {
    id: string;
    name: string;
    code: string;
    vehicleType?: {
        id: string;
        name: string;
        code: string;
    } | null;
    vehicleMake?: {
        id: string;
        name: string;
        code: string;
    } | null;
}

export interface AdminVehicle {
    id: string;
    registrationNumber: string;
    manufacturingYear: number;
    color: string;
    ownerType: AdminVehicleOwnerType;
    ownerUserId: string | null;
    approvalStatus: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    vehicleModel: AdminVehicleModel;
    owner: AdminVehiclePerson | null;
}

export interface ListAdminVehiclesQuery {
    page?: number;
    limit?: number;
    ownerType: AdminVehicleOwnerType;
}

export interface AdminVehiclesListResponse {
    success: boolean;
    message: string;
    data: {
        items: AdminVehicle[];
        totalItems: number;
        page: number;
        limit: number;
    };
    timestamp: string;
}

export interface CreateAdminVehiclePayload {
    vehicleModelId: string;
    vehicleTypeId: string;
    registrationNumber: string;
    manufacturingYear: number;
    color: string;
}

export interface CreateAdminVehicleResponse {
    success: boolean;
    message: string;
    data: AdminVehicle;
    timestamp: string;
}

export type UpdateAdminVehiclePayload = Partial<
    Omit<CreateAdminVehiclePayload, "vehicleTypeId">
>;

export interface UpdateAdminVehicleResponse {
    success: boolean;
    message: string;
    data: AdminVehicle;
    timestamp: string;
}
