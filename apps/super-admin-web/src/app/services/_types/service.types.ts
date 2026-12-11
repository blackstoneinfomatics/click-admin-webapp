
export type ServiceAreaStatus = string;

export type GeoJsonPosition = [longitude: number, latitude: number];

export interface ServiceAreaPolygon {
    type: "Polygon";
    coordinates: GeoJsonPosition[][];
}

export interface ServiceAreaMultiPolygon {
    type: "MultiPolygon";
    coordinates: GeoJsonPosition[][][];
}

export type ServiceAreaBoundary =
    | ServiceAreaPolygon
    | ServiceAreaMultiPolygon;

export interface ServiceAreaRecord {
    id: string;
    code: string;
    name: string;

    country: string;
    countryCode: string;
    state: string;
    stateCode: string;
    city: string;

    timezone: string;

    /**
     * GeoJSON returned by the backend.
     * Prisma Unsupported("geometry") fields must be converted
     * to GeoJSON in the API response.
     */
    boundary?: ServiceAreaBoundary | null;

    is24x7: boolean;
    status: ServiceAreaStatus;

    createdById?: string | null;
    updatedById?: string | null;

    createdAt: string;
    updatedAt: string;
    deletedAt?: string | null;
}

export type ServiceAreaStatusFilter =
    | "ALL"
    | ServiceAreaStatus;

export interface ServiceAreaFormValues {
    code: string;
    name: string;

    country: string;
    countryCode: string;
    state: string;
    stateCode: string;
    city: string;

    timezone: string;

    is24x7: boolean;
    status: ServiceAreaStatus;
}

export interface ServiceMapPoint {
    id: string;
    lat: number;
    lng: number;
}

export interface SelectedMapPlace {
    id: string;
    name: string;
    address: string;

    lat: number;
    lng: number;

    osmId?: string;
    countryCode?: string;
    countryName?: string;
    state?: string;
    district?: string;
    city?: string;
    area?: string;
    street?: string;
}

export type ServiceCoverageFilter =
    | "ALL"
    | "COUNTRY"
    | "STATE"
    | "DISTRICT"
    | "CITY"
    | "AREA"
    | "STREET"
    | "PLACE";

export interface ServiceLocationFiltersValue {
    countryCode: string;
    state: string;
    district: string;
    city: string;
    area: string;
    street: string;
    place: string;
}

export const DEFAULT_SERVICE_LOCATION_FILTERS: ServiceLocationFiltersValue = {
    countryCode: "",
    state: "",
    district: "",
    city: "",
    area: "",
    street: "",
    place: "",
};

export const SERVICE_AREA_STORAGE_KEY =
    "click-bike-service-areas";

export const DEFAULT_SERVICE_AREA_FORM: ServiceAreaFormValues = {
    code: "",
    name: "",

    country: "India",
    countryCode: "IN",
    state: "",
    stateCode: "",
    city: "",

    timezone: "Asia/Kolkata",

    is24x7: true,
    status: "INACTIVE",
};

export function isServiceAreaActive(
    serviceArea: ServiceAreaRecord,
): boolean {
    return (
        serviceArea.status.toUpperCase() === "ACTIVE" &&
        !serviceArea.deletedAt
    );
}

export function getServiceAreaBoundaryVertexCount(
    boundary?: ServiceAreaBoundary | null,
): number {
    if (!boundary) return 0;

    if (boundary.type === "Polygon") {
        // GeoJSON polygon rings repeat the first position at the end.
        return Math.max(
            0,
            (boundary.coordinates[0]?.length ?? 0) - 1,
        );
    }

    return boundary.coordinates.reduce((total, polygon) => {
        const outerRing = polygon[0] ?? [];
        return total + Math.max(0, outerRing.length - 1);
    }, 0);
}
