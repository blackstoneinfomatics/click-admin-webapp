"use client";

import { useCallback, useEffect, useState } from "react";
import {
    serviceAreaService,
    type WeeklyWorkingSchedule,
    type DailyWorkingHours,
} from "@click-bike-service/api";
import Loader from "@/components/shared/loader";

import {
    WEEKDAYS,
    buildDefaultSchedule,
    toOperatingHoursArray,
    fromAnyOperatingHours,
} from "../constants";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

function extractMessage(e: any, fallback: string): string {
    const msg = e?.response?.data?.message ?? e?.message ?? fallback;
    return Array.isArray(msg) ? msg.join(", ") : String(msg);
}

export function OperatingHoursTab({
    serviceId,
    initialIs24x7,
    initialSchedule,
}: {
    serviceId: string;
    initialIs24x7: boolean;
    initialSchedule?: WeeklyWorkingSchedule | null;
}) {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [is24x7, setIs24x7] = useState(initialIs24x7);
    const [schedule, setSchedule] = useState<WeeklyWorkingSchedule>(
        initialSchedule ?? buildDefaultSchedule()
    );

    useEffect(() => {
        let cancelled = false;
        async function load() {
            try {
                setLoading(true);
                setError("");
                const res = await serviceAreaService.getOperatingHours(serviceId);
                if (cancelled) return;
                const data = res.data as any;

                const nextIs24x7 =
                    typeof data?.is24x7 === "boolean" ? data.is24x7 : initialIs24x7;
                setIs24x7(nextIs24x7);

                const source =
                    data?.operatingHours ??
                    data?.weeklySchedule ??
                    data?.hours ??
                    data?.schedule ??
                    data;
                setSchedule(fromAnyOperatingHours(source));
            } catch (e: any) {
                if (cancelled) return;
                console.error("Operating hours fetch failed:", e);
                const status = getHttpStatus(e);
                if (status === 429) {
                    setError("Too many requests. Please wait a minute and try again.");
                } else {
                    setError(extractMessage(e, "Could not load operating hours."));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [serviceId, initialIs24x7]);

    const updateDay = useCallback(
        (key: keyof WeeklyWorkingSchedule, patch: Partial<DailyWorkingHours>) => {
            setSchedule((prev) => ({
                ...prev,
                [key]: { ...prev[key], ...patch },
            }));
        },
        []
    );

    const handleSave = async () => {
        setError("");
        setSuccess("");

        // Build array of ALL 7 days (backend expects 1–7; sending 7 is valid)
        const operatingHours = toOperatingHoursArray(schedule);

        // Validate enabled days
        const enabledDays = WEEKDAYS.filter(({ key }) => schedule[key].enabled);
        if (enabledDays.length === 0) {
            setError("Please enable at least one working day.");
            return;
        }
        for (const { key, label } of enabledDays) {
            const day = schedule[key];
            if (!day.startTime || !day.endTime) {
                setError(`${label}: open and close times are required.`);
                return;
            }
            if (day.startTime >= day.endTime) {
                setError(`${label}: close time must be after open time.`);
                return;
            }
        }

        setSaving(true);
        try {
            const res = await serviceAreaService.updateOperatingHours(serviceId, {
                operatingHours,
            });
            const data = res.data as any;
            const nextIs24x7 = typeof data?.is24x7 === "boolean" ? data.is24x7 : is24x7;
            setIs24x7(nextIs24x7);
            const source =
                data?.operatingHours ??
                data?.weeklySchedule ??
                data;
            setSchedule(fromAnyOperatingHours(source));
            setSuccess("Operating hours updated successfully.");
        } catch (e: any) {
            console.error("Operating hours update failed:", e);
            const status = getHttpStatus(e);
            if (status === 429) {
                setError("Too many updates in a short time. Please wait a minute and try again.");
            } else {
                setError(extractMessage(e, "Could not update operating hours."));
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
                <div className="flex h-40 items-center justify-center">
                    <Loader label="Loading operating hours..." />
                </div>
            </section>
        );
    }

    return (
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold text-white">Operating Hours</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Configure whether the service area runs 24/7 or on a weekly schedule.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                    {saving ? (
                        <Loader label="Saving..." size="sm" inline />
                    ) : (
                        "Save Operating Hours"
                    )}
                </button>
            </div>

            {error && (
                <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {error}
                </div>
            )}
            {success && (
                <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                    {success}
                </div>
            )}

            <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                <div>
                    <p className="text-sm font-medium text-slate-200">24/7 Service</p>
                    <p className="text-xs text-slate-500">All days, all hours.</p>
                </div>
                <button
                    type="button"
                    onClick={() => setIs24x7((v) => !v)}
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${is24x7 ? "bg-emerald-600" : "bg-slate-600"
                        }`}
                >
                    <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${is24x7 ? "left-6" : "left-1"
                            }`}
                    />
                </button>
            </div>

            <div className={`mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 ${is24x7 ? "opacity-50" : ""}`}>
                {WEEKDAYS.map(({ key, label }) => {
                    const day = schedule[key];
                    const disabled = is24x7;
                    return (
                        <div key={key} className="rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-slate-200">{label}</span>
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={day.enabled}
                                    disabled={disabled}
                                    onClick={() => updateDay(key, { enabled: !day.enabled })}
                                    className={`relative h-5 w-9 shrink-0 rounded-full transition ${day.enabled ? "bg-emerald-600" : "bg-slate-600"
                                        } disabled:opacity-50`}
                                >
                                    <span
                                        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${day.enabled ? "left-4" : "left-0.5"
                                            }`}
                                    />
                                </button>
                            </div>

                            {day.enabled && (
                                <div className="mt-3 grid grid-cols-2 gap-2">
                                    <label className="block">
                                        <span className="block text-[10px] uppercase text-slate-500">Open</span>
                                        <input
                                            type="time"
                                            value={day.startTime}
                                            disabled={disabled}
                                            onChange={(e) => updateDay(key, { startTime: e.target.value })}
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-2 py-1.5 text-xs text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="block text-[10px] uppercase text-slate-500">Close</span>
                                        <input
                                            type="time"
                                            value={day.endTime}
                                            disabled={disabled}
                                            onChange={(e) => updateDay(key, { endTime: e.target.value })}
                                            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-2 py-1.5 text-xs text-white outline-none focus:border-indigo-500 disabled:opacity-50"
                                        />
                                    </label>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}