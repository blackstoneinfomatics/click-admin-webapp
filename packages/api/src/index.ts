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

// --- Service Area ---
export * from "./endpoints/service-area.endpoints";
export * from "./services/service-area.service";
export * from "./types/service-area.types";

// packages/api/src/index.ts — append these lines
export { serviceAreaService } from "./services/service-area.service";
export {
    SERVICE_AREA_ENDPOINTS,
    SERVICE_AREA_BASE,
} from "./endpoints/service-area.endpoints";
export type {
    ServiceAreaRecord,
    ServiceAreaBoundaryResponse,
    ServiceMapPoint,
    CreateServiceAreaPayload,
    UpdateServiceAreaPayload,
    UpdateBoundaryPayload,
    ListServiceAreasQuery,
    BoundaryHistoryVersion,
    BoundaryHistoryListResponse,
    BoundaryHistoryVersionDetail,
    ListBoundaryHistoryQuery,
    WeekdayKey,
    OperatingHoursEntry,
    UpdateServiceAreaOperatingHoursPayload,
    ServiceAreaOperatingHoursResponse,
    DailyWorkingHours,
    WeeklyWorkingSchedule,
} from "./types/service-area.types";

//packages/api/src/index.ts