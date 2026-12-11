export interface ServiceMapPoint {
    id: string;
    lat: number;
    lng: number;
}

/**
 * A service point is a NAMED COVERAGE POLYGON.
 * Drawing the polygon creates the service point — no separate marker.
 */
export interface ServicePoint {
    id: string;
    name: string;
    polygon: ServiceMapPoint[];
    description?: string;
}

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
    status: "ACTIVE" | "INACTIVE" | "DRAFT";
    is24x7: boolean;
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string | null;
    boundary?: any;
    servicePoints?: ServicePoint[];
    weeklySchedule?: Record<string, { enabled: boolean; startTime: string; endTime: string }>;
    /** @deprecated Use ServiceAreaOverride records instead. */
    serviceStop?: {
        enabled: boolean;
        scope: "SERVICE_AREA" | "AREA" | "CITY";
        locationName: string;
        reason: string;
        startDate: string;
        endDate: string;
    };
}

export interface CreateServiceAreaPayload {
    name: string;
    country: string;
    countryCode: string;
    state: string;
    stateCode: string;
    city: string;
    is24x7?: boolean;
    boundary?: {
        type: "MultiPolygon" | "Polygon";
        coordinates: number[][][] | number[][][][];
        servicePoints?: Array<{ id: string; name: string; polygonIndex: number }>;
    };
}

export interface UpdateServiceAreaPayload {
    name?: string;
    country?: string;
    countryCode?: string;
    state?: string;
    stateCode?: string;
    city?: string;
}

export interface UpdateBoundaryPayload {
    boundary: {
        type: "MultiPolygon";
        coordinates: number[][][][];
        servicePoints?: Array<{ id: string; name: string; polygonIndex: number }>;
    };
    changeReason: string;
}

export interface ListServiceAreasQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    countryCode?: string;
    state?: string;
    city?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

export interface ServiceAreaBoundaryResponse {
    id: string;
    boundary: {
        type: "Polygon" | "MultiPolygon";
        coordinates: number[][][] | number[][][][];
        servicePoints?: Array<{ id: string; name: string; polygonIndex: number }>;
    } | null;
    servicePoints?: Array<{ id: string; name: string; polygonIndex: number }>;
    updatedAt?: string;
}

// ── Boundary History ────────────────────────────────────────────────

export interface BoundaryHistoryVersion {
    version: number;
    changeReason: string;
    changedBy: string;
    changedByName?: string;
    createdAt: string;
    servicePointsCount?: number;
    polygonsCount?: number;
    verticesCount?: number;
}

export interface BoundaryHistoryListResponse {
    items: BoundaryHistoryVersion[];
    meta: {
        totalItems: number;
        itemCount: number;
        itemsPerPage: number;
        totalPages: number;
        currentPage: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

export interface BoundaryHistoryVersionDetail {
    version: number;
    changeReason: string;
    changedBy: string;
    changedByName?: string;
    createdAt: string;
    boundary: {
        type: "Polygon" | "MultiPolygon";
        coordinates: number[][][] | number[][][][];
        servicePoints?: Array<{ id: string; name: string; polygonIndex: number }>;
    } | null;
    servicePoints?: Array<{ id: string; name: string; polygonIndex: number }>;
}

export interface ListBoundaryHistoryQuery {
    page?: number;
    limit?: number;
}

// ── Operating Hours ─────────────────────────────────────────────────

export type WeekdayKey =
    | "monday" | "tuesday" | "wednesday" | "thursday"
    | "friday" | "saturday" | "sunday";

export type DayOfWeek =
    | "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY"
    | "FRIDAY" | "SATURDAY" | "SUNDAY";

export interface OperatingHoursEntry {
    dayOfWeek: DayOfWeek;
    isClosed: boolean;
    openTime: string;
    closeTime: string;
}

export interface UpdateServiceAreaOperatingHoursPayload {
    operatingHours: OperatingHoursEntry[];
}

export interface ServiceAreaOperatingHoursResponse {
    id: string;
    is24x7: boolean;
    operatingHours: OperatingHoursEntry[];
    updatedAt?: string;
}

export interface DailyWorkingHours {
    enabled: boolean;
    startTime: string;
    endTime: string;
}

export type WeeklyWorkingSchedule = Record<WeekdayKey, DailyWorkingHours>;

// ── Service Area Overrides (Holidays / Emergency Closures) ──────────

export type OverrideType = "CLOSED" | "OPEN";
export type OverrideSource = "SCHEDULED" | "EMERGENCY";

export interface ServiceAreaOverride {
    id: string;
    serviceAreaId: string;
    type: OverrideType;
    source: OverrideSource;
    startsAt: string;   // ISO 8601, no timezone suffix
    endsAt: string;
    reason: string;
    createdAt?: string;
    updatedAt?: string;
    deletedAt?: string | null;
    createdBy?: string;
    updatedBy?: string;
}

export interface CreateServiceAreaOverridePayload {
    type: OverrideType;
    source: OverrideSource;
    startsAt: string;
    endsAt: string;
    reason: string;
}

export interface UpdateServiceAreaOverridePayload {
    type?: OverrideType;
    source?: OverrideSource;
    startsAt?: string;
    endsAt?: string;
    reason?: string;
}

export interface ListServiceAreaOverridesQuery {
    page?: number;
    limit?: number;
    type?: OverrideType;
    source?: OverrideSource;
    from?: string;
    to?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}

export interface ListServiceAreaOverridesResponse {
    items: ServiceAreaOverride[];
    meta?: {
        totalItems: number;
        itemCount: number;
        itemsPerPage: number;
        totalPages: number;
        currentPage: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}