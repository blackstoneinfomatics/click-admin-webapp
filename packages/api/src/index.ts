export * from "./client/api-client";
export * from "./client/api-error";
export * from "./client/api-types";
export * from "./client/auth-refresh";

export * from "./config/api.config";

export * from "./endpoints/auth.endpoints";
export * from "./services/auth.service";
export * from "./types/auth.types";

export * from "./endpoints/user.endpoints";
export * from "./services/user.service";
export * from "./types/user.types";

export * from "./endpoints/vehicle.endpoints";
export * from "./services/vehicles.service";
export * from "./types/vehicle.types";

// --- Service Area ---
export * from "./endpoints/service-area.endpoints";
export * from "./services/service-area.service";
export * from "./types/service-area.types";

// ── Explicit re-exports (for tooling that doesn't follow `export *`) ──

export { serviceAreaService } from "./services/service-area.service";
export {
    SERVICE_AREA_ENDPOINTS,
    SERVICE_AREA_BASE,
    SERVICE_AREA_ADMIN_BASE,
} from "./endpoints/service-area.endpoints";

export type {
    // Core
    ServiceAreaRecord,
    ServiceMapPoint,
    ServicePoint,
    CreateServiceAreaPayload,
    UpdateServiceAreaPayload,
    ListServiceAreasQuery,

    // Boundary
    UpdateBoundaryPayload,
    ServiceAreaBoundaryResponse,

    // Boundary History
    BoundaryHistoryVersion,
    BoundaryHistoryListResponse,
    BoundaryHistoryVersionDetail,
    ListBoundaryHistoryQuery,

    // Operating Hours
    WeekdayKey,
    DayOfWeek,
    OperatingHoursEntry,
    UpdateServiceAreaOperatingHoursPayload,
    ServiceAreaOperatingHoursResponse,
    DailyWorkingHours,
    WeeklyWorkingSchedule,

    // Overrides (Holidays / Emergency Closures)
    OverrideType,
    OverrideSource,
    ServiceAreaOverride,
    CreateServiceAreaOverridePayload,
    UpdateServiceAreaOverridePayload,
    ListServiceAreaOverridesQuery,
    ListServiceAreaOverridesResponse,
} from "./types/service-area.types";