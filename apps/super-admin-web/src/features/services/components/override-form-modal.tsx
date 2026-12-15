"use client";

import { useMemo, useState } from "react";
import Loader from "@/components/shared/loader";
import {
    serviceAreaService,
    type OverrideType,
    type OverrideSource,
    type ServiceAreaOverride,
    type CreateServiceAreaOverridePayload,
} from "@click-bike-service/api";
import { toApiDateTime } from "../utils/datetime";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

const pad = (n: number) => String(n).padStart(2, "0");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function parseApiDate(api: string): Date | null {
    if (!api) return null;
    const d = new Date(api);
    return Number.isNaN(d.getTime()) ? null : d;
}

function toApiFromDate(d: Date): string {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function buildMonthGrid(year: number, month: number): (number | null)[] {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
}

/* ── Calendar ────────────────────────────────────────────────────── */

function CalendarPicker({
    value,
    onChange,
    minDate,
}: {
    value: Date;
    onChange: (d: Date) => void;
    minDate?: Date;
}) {
    const [viewYear, setViewYear] = useState(value.getFullYear());
    const [viewMonth, setViewMonth] = useState(value.getMonth());

    const cells = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

    const prevMonth = () => {
        if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
        else setViewMonth(viewMonth - 1);
    };
    const nextMonth = () => {
        if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
        else setViewMonth(viewMonth + 1);
    };

    const pickDay = (day: number) => {
        const next = new Date(viewYear, viewMonth, day, value.getHours(), value.getMinutes());
        onChange(next);
    };

    const today = new Date();
    const isToday = (d: number) =>
        d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();
    const isSelected = (d: number) =>
        d === value.getDate() && viewMonth === value.getMonth() && viewYear === value.getFullYear();
    const isDisabled = (d: number) => {
        if (!minDate) return false;
        const candidate = new Date(viewYear, viewMonth, d);
        const minDay = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
        return candidate < minDay;
    };

    return (
        <div className="rounded-xl border border-white/10 bg-black/60 p-3">
            <div className="mb-2 flex items-center justify-between">
                <button
                    type="button"
                    onClick={prevMonth}
                    className="rounded-md px-2 py-1 text-white/60 hover:bg-white/10 hover:text-white"
                    aria-label="Previous month"
                >
                    ‹
                </button>
                <div className="text-sm font-semibold text-white">
                    {MONTHS[viewMonth]} {viewYear}
                </div>
                <button
                    type="button"
                    onClick={nextMonth}
                    className="rounded-md px-2 py-1 text-white/60 hover:bg-white/10 hover:text-white"
                    aria-label="Next month"
                >
                    ›
                </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] text-white/40">
                {DOW.map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1">
                {cells.map((d, i) => {
                    if (d === null) return <div key={`empty-${i}`} />;
                    const selected = isSelected(d);
                    const todayMark = isToday(d);
                    const disabled = isDisabled(d);
                    return (
                        <button
                            key={d}
                            type="button"
                            onClick={() => !disabled && pickDay(d)}
                            disabled={disabled}
                            className={`aspect-square rounded-md text-xs font-medium transition ${selected
                                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                                : disabled
                                    ? "cursor-not-allowed text-white/20"
                                    : todayMark
                                        ? "bg-white/10 text-white ring-1 ring-indigo-400/60"
                                        : "text-white/70 hover:bg-white/10 hover:text-white"
                                }`}
                        >
                            {d}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}

/* ── Time ────────────────────────────────────────────────────────── */

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = Array.from({ length: 60 }, (_, i) => i);

function TimePicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
    const setHour = (h: number) => {
        const next = new Date(value);
        next.setHours(h);
        onChange(next);
    };
    const setMinute = (m: number) => {
        const next = new Date(value);
        next.setMinutes(m);
        onChange(next);
    };

    return (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <select
                value={value.getHours()}
                onChange={(e) => setHour(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-white/10 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-400"
            >
                {HOURS.map((h) => <option key={h} value={h} className="bg-black text-white">{pad(h)}</option>)}
            </select>
            <span className="text-lg font-bold text-white/40">:</span>
            <select
                value={value.getMinutes()}
                onChange={(e) => setMinute(Number(e.target.value))}
                className="h-11 w-full rounded-xl border border-white/10 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-400"
            >
                {MINUTES.map((m) => <option key={m} value={m} className="bg-black text-white">{pad(m)}</option>)}
            </select>
        </div>
    );
}

/* ── Date+Time Block ─────────────────────────────────────────────── */

function DateTimeBlock({
    label,
    value,
    onChange,
    minDate,
}: {
    label: string;
    value: Date;
    onChange: (d: Date) => void;
    minDate?: Date;
}) {
    return (
        <div className="rounded-xl border border-white/10 bg-black/40 p-3">
            <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/60">{label}</span>
                <span className="text-[10px] text-white/40">
                    {value.toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
                </span>
            </div>
            <CalendarPicker value={value} onChange={onChange} minDate={minDate} />
            <div className="mt-3">
                <TimePicker value={value} onChange={onChange} />
            </div>
        </div>
    );
}

/* ── Modal ───────────────────────────────────────────────────────── */

export function OverrideFormModal({
    serviceId,
    existing,
    onClose,
    onSaved,
}: {
    serviceId: string;
    existing?: ServiceAreaOverride | null;
    onClose: () => void;
    onSaved: () => void;
}) {
    const isEdit = !!existing;

    const [type, setType] = useState<OverrideType>(existing?.type ?? "CLOSED");
    const [source, setSource] = useState<OverrideSource>(existing?.source ?? "SCHEDULED");

    const [startDate, setStartDate] = useState<Date>(() => {
        return parseApiDate(existing?.startsAt ?? "") ?? new Date();
    });
    const [endDate, setEndDate] = useState<Date>(() => {
        return parseApiDate(existing?.endsAt ?? "") ?? new Date(Date.now() + 24 * 60 * 60 * 1000);
    });

    const [reason, setReason] = useState(existing?.reason ?? "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const validate = (): string | null => {
        if (!reason.trim()) return "Reason is required.";
        if (startDate >= endDate) return "End must be after start.";
        return null;
    };

    const handleSubmit = async () => {
        setError("");
        const v = validate();
        if (v) { setError(v); return; }

        setSaving(true);
        const payload: CreateServiceAreaOverridePayload = {
            type,
            source,
            startsAt: toApiFromDate(startDate),
            endsAt: toApiFromDate(endDate),
            reason: reason.trim(),
        };

        try {
            if (isEdit && existing) {
                await serviceAreaService.updateOverride(serviceId, existing.id, payload);
            } else {
                await serviceAreaService.createOverride(serviceId, payload);
            }
            onSaved();
        } catch (e: any) {
            const status = getHttpStatus(e);
            if (status === 429) {
                setError("Too many requests. Please wait a minute and try again.");
            } else {
                const msg = e?.response?.data?.message ?? e?.message ?? "Could not save override.";
                setError(Array.isArray(msg) ? msg.join(", ") : String(msg));
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            {isEdit ? "Edit Override" : "Create Override"}
                        </h3>
                        <p className="text-xs text-white/50">
                            Pick a date and time range for this closure or opening.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white/70 hover:bg-white/5 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                </div>

                {/* Body */}
                <div className="max-h-[75vh] space-y-5 overflow-y-auto p-6">
                    {/* Highlighted error */}
                    {error && (
                        <div
                            role="alert"
                            className="flex items-start gap-3 rounded-xl border border-rose-400/50 bg-rose-500/15 px-4 py-3 text-sm text-rose-100 shadow-[0_0_0_1px_rgba(244,63,94,0.15)] backdrop-blur"
                        >
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/30 text-rose-200">!</span>
                            <span className="flex-1">{error}</span>
                        </div>
                    )}

                    {/* Type + Source */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="block">
                            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-white/50">Type</span>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value as OverrideType)}
                                className="h-11 w-full rounded-xl border border-white/10 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-400"
                            >
                                <option value="CLOSED" className="bg-black text-white">Closed</option>
                                <option value="OPEN" className="bg-black text-white">Open</option>
                            </select>
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-white/50">Source</span>
                            <select
                                value={source}
                                onChange={(e) => setSource(e.target.value as OverrideSource)}
                                className="h-11 w-full rounded-xl border border-white/10 bg-black/60 px-3 text-sm text-white outline-none focus:border-indigo-400"
                            >
                                <option value="SCHEDULED" className="bg-black text-white">Scheduled</option>
                                <option value="EMERGENCY" className="bg-black text-white">Emergency</option>
                            </select>
                        </label>
                    </div>

                    {/* Date + Time blocks */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <DateTimeBlock label="Starts at" value={startDate} onChange={setStartDate} />
                        <DateTimeBlock label="Ends at" value={endDate} onChange={setEndDate} minDate={startDate} />
                    </div>

                    {/* Reason */}
                    <label className="block">
                        <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-white/50">Reason</span>
                        <textarea
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                            maxLength={500}
                            placeholder="e.g. Public holiday / political meeting"
                            className="w-full resize-y rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-sm text-white outline-none placeholder:text-white/30 focus:border-indigo-400"
                        />
                        <div className="mt-1 text-right text-xs text-white/40">{reason.length}/500</div>
                    </label>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 border-t border-white/10 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/70 hover:bg-white/5 disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={saving}
                        className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader label="Saving..." size="sm" inline />
                        ) : isEdit ? (
                            "Update Override"
                        ) : (
                            "Save Override"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}