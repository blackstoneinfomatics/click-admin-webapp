import { API_BASE_URL } from "../config/api.config";

export const VEHICLE_TYPES_ENDPOINT = `${API_BASE_URL}/admin/vehicles/types`;

export const VEHICLE_TYPE_BY_ID_ENDPOINT = (id: string) =>
    `${VEHICLE_TYPES_ENDPOINT}/${id}`;

export const VEHICLE_TYPE_STATUS_ENDPOINT = (id: string) =>
    `${VEHICLE_TYPES_ENDPOINT}/${id}/status`;
