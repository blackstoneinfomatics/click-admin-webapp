export type WeekdayKey =
    | "monday" | "tuesday" | "wednesday" | "thursday"
    | "friday" | "saturday" | "sunday";

export interface DailyWorkingHours {
    enabled: boolean;
    startTime: string;
    endTime: string;
}

export type WeeklyWorkingSchedule = Record<WeekdayKey, DailyWorkingHours>;

export type ServiceStopScope = "SERVICE_AREA" | "AREA" | "CITY";

export interface ServiceStopSettings {
    enabled: boolean;
    scope: ServiceStopScope;
    locationName: string;
    reason: string;
    startDate: string;
    endDate: string;
}

/** All possible tabs across the feature (superset). */
export type ServiceAreaTab =
    | "basic"
    | "coverage"
    | "operatingHours"
    | "holidays"
    | "history";

/** Edit page tabs — no history (history is audit proof, view-only). */
export type ServiceAreaEditTab = Exclude<ServiceAreaTab, "history">;

/** View page tabs — includes history (read-only proof). */
export type ServiceAreaViewTab = ServiceAreaTab;