import { apiClient } from "../client/api-client";
import { VEHICLE_DOCUMENT_TYPE_ENDPOINTS } from "../endpoints/vehicle-document-type.endpoints";
import type {
    VehicleDocumentType,
    CreateVehicleDocumentTypePayload,
    UpdateVehicleDocumentTypePayload,
    UpdateVehicleDocumentTypeStatusPayload,
    ListVehicleDocumentTypesQuery,
} from "../types/vehicle-document-type.types";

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
        items: VehicleDocumentType[];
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

function buildQueryString(query?: ListVehicleDocumentTypesQuery): string {
    const p = new URLSearchParams();
    p.append("page", String(query?.page ?? 1));
    p.append("limit", String(query?.limit ?? 10));

    if (query?.search?.trim()) p.append("search", query.search.trim());
    if (query?.status) p.append("status", query.status);
    if (query?.isMandatory !== undefined) p.append("isMandatory", String(query.isMandatory));
    if (query?.requiresExpiry !== undefined) p.append("requiresExpiry", String(query.requiresExpiry));
    if (query?.sortBy) p.append("sortBy", query.sortBy);
    if (query?.sortOrder) p.append("sortOrder", query.sortOrder);

    return `?${p.toString()}`;
}

export const vehicleDocumentTypeService = {
    async list(query?: ListVehicleDocumentTypesQuery): Promise<ListEnvelope> {
        return apiClient.get<ListEnvelope>(
            `${VEHICLE_DOCUMENT_TYPE_ENDPOINTS.LIST}${buildQueryString(query)}`
        );
    },

    async getById(id: string): Promise<Envelope<VehicleDocumentType>> {
        return apiClient.get<Envelope<VehicleDocumentType>>(
            VEHICLE_DOCUMENT_TYPE_ENDPOINTS.BY_ID(id)
        );
    },

    async create(payload: CreateVehicleDocumentTypePayload): Promise<Envelope<VehicleDocumentType>> {
        return apiClient.post<Envelope<VehicleDocumentType>>(
            VEHICLE_DOCUMENT_TYPE_ENDPOINTS.CREATE,
            payload
        );
    },

    async update(id: string, payload: UpdateVehicleDocumentTypePayload): Promise<Envelope<VehicleDocumentType>> {
        return apiClient.patch<Envelope<VehicleDocumentType>>(
            VEHICLE_DOCUMENT_TYPE_ENDPOINTS.UPDATE(id),
            payload
        );
    },

    async updateStatus(id: string, payload: UpdateVehicleDocumentTypeStatusPayload): Promise<Envelope<VehicleDocumentType>> {
        return apiClient.patch<Envelope<VehicleDocumentType>>(
            VEHICLE_DOCUMENT_TYPE_ENDPOINTS.UPDATE_STATUS(id),
            payload
        );
    },

    async archive(id: string): Promise<Envelope<VehicleDocumentType>> {
        return apiClient.delete<Envelope<VehicleDocumentType>>(
            VEHICLE_DOCUMENT_TYPE_ENDPOINTS.DELETE(id)
        );
    },
};