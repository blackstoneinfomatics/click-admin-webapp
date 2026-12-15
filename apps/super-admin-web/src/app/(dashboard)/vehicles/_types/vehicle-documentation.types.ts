export type {
    VehicleDocumentType as VehicleDocumentRequirement,
    CreateVehicleDocumentTypePayload as CreateDocumentRequirementPayload,
    UpdateVehicleDocumentTypePayload as UpdateDocumentRequirementPayload,
    UpdateVehicleDocumentTypeStatusPayload as UpdateDocumentRequirementStatusPayload,
    ListVehicleDocumentTypesQuery as ListDocumentRequirementsQuery,

} from "@click-bike-service/api";

// Keep these local aliases for UI readability
export type DocAppliesTo = "DRIVER" | "RIDER" | "BOTH";
export type AllowedFileType = "pdf" | "jpg" | "jpeg" | "png" | "webp";
export type DocStatus = "ACTIVE" | "INACTIVE";