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
export * from "./endpoints/admin-vehicle.endpoints";
export * from "./services/admin-vehicles.service";
export * from "./types/admin-vehicle.types";
export { adminVehiclesService } from "./services/admin-vehicles.service";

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

// Vehicle Makes
export * from "./endpoints/vehicle-make.endpoints";
export * from "./services/vehicle-make.service";
export * from "./types/vehicle-make.types";
export { vehicleMakeService } from "./services/vehicle-make.service";
export { VEHICLE_MAKE_ENDPOINTS, VEHICLE_MAKE_BASE } from "./endpoints/vehicle-make.endpoints";
export type {
    VehicleMake,
    CreateVehicleMakePayload,
    UpdateVehicleMakePayload,
    UpdateVehicleMakeStatusPayload,
    ListVehicleMakesQuery,
} from "./types/vehicle-make.types";

// Vehicle Document Types
export * from "./endpoints/vehicle-document-type.endpoints";
export * from "./services/vehicle-document-type.service";
export * from "./types/vehicle-document-type.types";
export { vehicleDocumentTypeService } from "./services/vehicle-document-type.service";
export { VEHICLE_DOCUMENT_TYPE_ENDPOINTS, VEHICLE_DOCUMENT_TYPE_BASE } from "./endpoints/vehicle-document-type.endpoints";
export type {
    VehicleDocumentType,
    CreateVehicleDocumentTypePayload,
    UpdateVehicleDocumentTypePayload,
    UpdateVehicleDocumentTypeStatusPayload,
    ListVehicleDocumentTypesQuery,
} from "./types/vehicle-document-type.types";

// Shared status enum (used by both makes and document-types)
export type { VehicleMasterStatus } from "./types/vehicle-make.types";

// Vehicle Models
export * from "./endpoints/vehicle-model.endpoints";
export * from "./services/vehicle-model.service";
export * from "./types/vehicle-model.types";
export { vehicleModelService } from "./services/vehicle-model.service";
export { VEHICLE_MODEL_ENDPOINTS, VEHICLE_MODEL_BASE } from "./endpoints/vehicle-model.endpoints";
export type {
    VehicleModel,
    CreateVehicleModelPayload,
    UpdateVehicleModelPayload,
    UpdateVehicleModelStatusPayload,
    ListVehicleModelsQuery,
} from "./types/vehicle-model.types";