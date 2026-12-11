import type {
    WeekdayKey,
    WeeklyWorkingSchedule,
    OperatingHoursEntry,
    DayOfWeek,
} from "@click-bike-service/api";

export const SERVICE_POINTS_CACHE_KEY = "service-area-points-cache";

export const WEEKDAYS: { key: WeekdayKey; label: string }[] = [
    { key: "monday", label: "Monday" },
    { key: "tuesday", label: "Tuesday" },
    { key: "wednesday", label: "Wednesday" },
    { key: "thursday", label: "Thursday" },
    { key: "friday", label: "Friday" },
    { key: "saturday", label: "Saturday" },
    { key: "sunday", label: "Sunday" },
];

/** Lowercase → uppercase enum mapping for the backend DTO. */
export const WEEKDAY_TO_DTO: Record<WeekdayKey, DayOfWeek> = {
    monday: "MONDAY",
    tuesday: "TUESDAY",
    wednesday: "WEDNESDAY",
    thursday: "THURSDAY",
    friday: "FRIDAY",
    saturday: "SATURDAY",
    sunday: "SUNDAY",
};

export const DTO_TO_WEEKDAY: Record<DayOfWeek, WeekdayKey> = {
    MONDAY: "monday",
    TUESDAY: "tuesday",
    WEDNESDAY: "wednesday",
    THURSDAY: "thursday",
    FRIDAY: "friday",
    SATURDAY: "saturday",
    SUNDAY: "sunday",
};

export const DEFAULT_WEEKLY_SCHEDULE: WeeklyWorkingSchedule = {
    monday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    tuesday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    wednesday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    thursday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    friday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    saturday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    sunday: { enabled: false, startTime: "09:00", endTime: "18:00" },
};

export function buildDefaultSchedule(): WeeklyWorkingSchedule {
    return {
        monday: { enabled: false, startTime: "09:00", endTime: "18:00" },
        tuesday: { enabled: false, startTime: "09:00", endTime: "18:00" },
        wednesday: { enabled: false, startTime: "09:00", endTime: "18:00" },
        thursday: { enabled: false, startTime: "09:00", endTime: "18:00" },
        friday: { enabled: false, startTime: "09:00", endTime: "18:00" },
        saturday: { enabled: false, startTime: "09:00", endTime: "18:00" },
        sunday: { enabled: false, startTime: "09:00", endTime: "18:00" },
    };
}

export function normalizeWeeklySchedule(
    raw: Record<string, { enabled: boolean; startTime: string; endTime: string }> | null | undefined
): WeeklyWorkingSchedule {
    const out: WeeklyWorkingSchedule = { ...DEFAULT_WEEKLY_SCHEDULE };
    if (!raw) return out;
    (Object.keys(DEFAULT_WEEKLY_SCHEDULE) as WeekdayKey[]).forEach((day) => {
        const value = raw[day];
        if (value && typeof value.enabled === "boolean") {
            out[day] = {
                enabled: value.enabled,
                startTime: value.startTime ?? DEFAULT_WEEKLY_SCHEDULE[day].startTime,
                endTime: value.endTime ?? DEFAULT_WEEKLY_SCHEDULE[day].endTime,
            };
        }
    });
    return out;
}

/**
 * Convert frontend schedule → backend operatingHours array.
 * Sends ALL 7 days (one entry per day) with `dayOfWeek`, `isClosed`,
 * `openTime`, `closeTime`. Disabled days → `isClosed: true`.
 */
export function toOperatingHoursArray(
    schedule: WeeklyWorkingSchedule
): OperatingHoursEntry[] {
    return WEEKDAYS.map(({ key }) => ({
        dayOfWeek: WEEKDAY_TO_DTO[key],
        isClosed: !schedule[key].enabled,
        openTime: schedule[key].startTime,
        closeTime: schedule[key].endTime,
    }));
}

/** Case-insensitive weekday lookup, handles "MONDAY", "Monday", "mon", 1–7. */
const DAY_ALIASES: Record<string, WeekdayKey> = {
    mon: "monday", monday: "monday",
    tue: "tuesday", tues: "tuesday", tuesday: "tuesday",
    wed: "wednesday", weds: "wednesday", wednesday: "wednesday",
    thu: "thursday", thur: "thursday", thurs: "thursday", thursday: "thursday",
    fri: "friday", friday: "friday",
    sat: "saturday", saturday: "saturday",
    sun: "sunday", sunday: "sunday",
};

function coerceDay(raw: any): WeekdayKey | null {
    if (raw == null) return null;
    if (typeof raw === "number") {
        const byOne = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"][raw - 1];
        if (byOne) return byOne as WeekdayKey;
        const byZero = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][raw];
        if (byZero) return byZero as WeekdayKey;
        return null;
    }
    const key = String(raw).trim().toLowerCase();
    return DAY_ALIASES[key] ?? null;
}

function coerceTime(raw: any, fallback: string): string {
    if (raw == null) return fallback;
    const s = String(raw).trim();
    const hhmm = s.match(/^(\d{1,2}):(\d{2})/);
    if (hhmm) return `${hhmm[1].padStart(2, "0")}:${hhmm[2]}`;
    const digits = s.match(/^(\d{1,2})(\d{2})$/);
    if (digits) return `${digits[1].padStart(2, "0")}:${digits[2]}`;
    const hourOnly = s.match(/^(\d{1,2})$/);
    if (hourOnly) return `${hourOnly[1].padStart(2, "0")}:00`;
    return fallback;
}

/**
 * Normalize ANY backend response into strict WeeklyWorkingSchedule.
 * Handles `dayOfWeek`/`day`/`dayOfWeek`, `isClosed`/`isOpen`/`enabled`,
 * `openTime`/`startTime`, `closeTime`/`endTime`, any case, numbers, etc.
 */
export function fromAnyOperatingHours(raw: any): WeeklyWorkingSchedule {
    const out: WeeklyWorkingSchedule = { ...DEFAULT_WEEKLY_SCHEDULE };
    if (!raw) return out;

    // Case A: array of entries
    if (Array.isArray(raw)) {
        for (const item of raw as any[]) {
            const day = coerceDay(
                item?.dayOfWeek ?? item?.day ?? item?.weekday ?? item?.name
            );
            if (!day) continue;
            const enabled =
                typeof item.isClosed === "boolean" ? !item.isClosed :
                    typeof item.isOpen === "boolean" ? item.isOpen :
                        typeof item.enabled === "boolean" ? item.enabled :
                            true;
            out[day] = {
                enabled,
                startTime: coerceTime(
                    item.openTime ?? item.startTime ?? item.open,
                    DEFAULT_WEEKLY_SCHEDULE[day].startTime
                ),
                endTime: coerceTime(
                    item.closeTime ?? item.endTime ?? item.close,
                    DEFAULT_WEEKLY_SCHEDULE[day].endTime
                ),
            };
        }
        return out;
    }

    // Case B: record keyed by day name (possibly wrapped)
    if (typeof raw === "object") {
        const candidate =
            raw.operatingHours ??
            raw.weeklySchedule ??
            raw.schedule ??
            raw.hours ??
            raw;

        if (Array.isArray(candidate)) return fromAnyOperatingHours(candidate);

        if (candidate && typeof candidate === "object") {
            for (const [k, v] of Object.entries(candidate)) {
                const day = coerceDay(k);
                if (!day || !v || typeof v !== "object") continue;
                const val = v as any;
                const enabled =
                    typeof val.isClosed === "boolean" ? !val.isClosed :
                        typeof val.isOpen === "boolean" ? val.isOpen :
                            typeof val.enabled === "boolean" ? val.enabled :
                                false;
                out[day] = {
                    enabled,
                    startTime: coerceTime(
                        val.openTime ?? val.startTime ?? val.open,
                        DEFAULT_WEEKLY_SCHEDULE[day].startTime
                    ),
                    endTime: coerceTime(
                        val.closeTime ?? val.endTime ?? val.close,
                        DEFAULT_WEEKLY_SCHEDULE[day].endTime
                    ),
                };
            }
        }
    }
    return out;
}

export function fromOperatingHoursArray(
    arr: OperatingHoursEntry[] | undefined | null
): WeeklyWorkingSchedule {
    return fromAnyOperatingHours(arr);
}

export const inputClass =
    "w-full rounded-lg border border-slate-700 bg-[#0C1321] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500";

export const inputReadonly =
    "w-full rounded-lg border border-slate-700 bg-[#0C1321] px-4 py-3 text-sm text-white outline-none cursor-not-allowed opacity-70";