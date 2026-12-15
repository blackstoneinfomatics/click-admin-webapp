"use client";

import { useEffect, useState } from "react";
import { serviceAreaService, type WeeklyWorkingSchedule } from "@click-bike-service/api";
import Loader from "@/components/shared/loader";

import { WEEKDAYS, fromAnyOperatingHours } from "../constants";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

export function OperatingHoursTabView({
    serviceId,
    initialIs24x7,
    initialSchedule,
}: {
    serviceId: string;
    initialIs24x7: boolean;
    initialSchedule?: WeeklyWorkingSchedule | null;
}) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [is24x7, setIs24x7] = useState(initialIs24x7);
    const [schedule, setSchedule] = useState<WeeklyWorkingSchedule | null>(
        initialSchedule ?? null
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
                    const msg = e?.response?.data?.message ?? e?.message ?? "Could not load operating hours.";
                    setError(Array.isArray(msg) ? msg.join(", ") : String(msg));
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load();
        return () => { cancelled = true; };
    }, [serviceId, initialIs24x7]);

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
            <h2 className="text-base font-semibold text-white">Operating Hours</h2>
            <p className="mt-1 text-sm text-slate-400">Read-only.</p>

            {error && (
                <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {error}
                </div>
            )}

            {is24x7 ? (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                    24/7 available — all days, all hours.
                </div>
            ) : schedule ? (
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {WEEKDAYS.map(({ key, label }) => {
                        const day = schedule[key];
                        return (
                            <div
                                key={key}
                                className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0C1321] p-4"
                            >
                                <span className="text-sm font-medium text-slate-200">{label}</span>
                                <span className={`text-sm ${day?.enabled ? "text-emerald-300" : "text-slate-500"}`}>
                                    {day?.enabled ? `${day.startTime} – ${day.endTime}` : "Closed"}
                                </span>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p className="mt-4 rounded-xl border border-slate-800 bg-[#0C1321] p-4 text-sm text-slate-400">
                    No weekly schedule saved.
                </p>
            )}
        </section>
    );
}