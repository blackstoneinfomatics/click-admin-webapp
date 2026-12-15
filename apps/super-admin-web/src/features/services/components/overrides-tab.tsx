"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    serviceAreaService,
    type ServiceAreaOverride,
} from "@click-bike-service/api";
import ActionMenu from "@/components/shared/action-menu";
import Loader from "@/components/shared/loader";
import { formatClosureDateTime } from "../utils/datetime";
import { OverrideFormModal } from "./override-form-modal";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

const TYPE_LABEL: Record<string, string> = { CLOSED: "Closed", OPEN: "Open" };
const SOURCE_LABEL: Record<string, string> = { SCHEDULED: "Scheduled", EMERGENCY: "Emergency" };

type TypeFilter = "ALL" | "CLOSED" | "OPEN";
type SourceFilter = "ALL" | "SCHEDULED" | "EMERGENCY";

interface FilterState {
    search: string;
    type: TypeFilter;
    source: SourceFilter;
}

const emptyFilters: FilterState = {
    search: "",
    type: "ALL",
    source: "ALL",
};

export function OverridesTab({ serviceId }: { serviceId: string }) {
    const [overrides, setOverrides] = useState<ServiceAreaOverride[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<ServiceAreaOverride | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    // Filter state — "draft" while typing, "applied" after clicking Apply
    const [draftFilters, setDraftFilters] = useState<FilterState>(emptyFilters);
    const [appliedFilters, setAppliedFilters] = useState<FilterState>(emptyFilters);

    const fetchOverrides = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const res = await serviceAreaService.listOverrides(serviceId);
            setOverrides(res.data.items ?? []);
        } catch (e: any) {
            console.error("Fetch overrides failed:", e);
            const status = getHttpStatus(e);
            setError(status === 429 ? "Too many requests. Please wait a minute." : e.message || "Could not load overrides.");
            setOverrides([]);
        } finally {
            setLoading(false);
        }
    }, [serviceId]);

    useEffect(() => { fetchOverrides(); }, [fetchOverrides]);

    const handleDelete = async (overrideId: string) => {
        if (!window.confirm("Delete this override?")) return;
        setDeletingId(overrideId);
        try {
            await serviceAreaService.deleteOverride(serviceId, overrideId);
            setOverrides((prev) => prev.filter((c) => c.id !== overrideId));
        } catch (e: any) {
            const status = getHttpStatus(e);
            setError(status === 429 ? "Too many requests. Please wait a minute." : e.message || "Could not delete override.");
        } finally {
            setDeletingId(null);
        }
    };

    const openCreate = () => { setEditing(null); setShowModal(true); };
    const openEdit = (o: ServiceAreaOverride) => { setEditing(o); setShowModal(true); };
    const onSaved = async () => { setShowModal(false); setEditing(null); await fetchOverrides(); };

    // Client-side filter
    const filtered = useMemo(() => {
        const q = appliedFilters.search.trim().toLowerCase();
        return overrides.filter((o) => {
            if (appliedFilters.type !== "ALL" && o.type !== appliedFilters.type) return false;
            if (appliedFilters.source !== "ALL" && o.source !== appliedFilters.source) return false;
            if (!q) return true;
            return (
                o.reason?.toLowerCase().includes(q) ||
                o.type.toLowerCase().includes(q) ||
                o.source.toLowerCase().includes(q) ||
                formatClosureDateTime(o.startsAt).toLowerCase().includes(q) ||
                formatClosureDateTime(o.endsAt).toLowerCase().includes(q)
            );
        });
    }, [overrides, appliedFilters]);

    const hasActiveFilters =
        appliedFilters.search !== "" ||
        appliedFilters.type !== "ALL" ||
        appliedFilters.source !== "ALL";

    const handleApply = () => setAppliedFilters({ ...draftFilters });
    const handleReset = () => {
        setDraftFilters(emptyFilters);
        setAppliedFilters(emptyFilters);
    };

    return (
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-white">Holidays / Emergency Overrides</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Schedule temporary closures or openings that override normal operating hours.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                    + Create Override
                </button>
            </div>

            {error && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 shadow-lg">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-current/20">!</span>
                    <span className="flex-1">{error}</span>
                </div>
            )}

            {/* ── Filter bar ─────────────────────────────────────────── */}
            <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#0c1626] p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-slate-400">Search</span>
                        <input
                            type="search"
                            value={draftFilters.search}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
                            placeholder="Search reason, dates..."
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                        />
                    </label>

                    <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-slate-400">Type</span>
                        <select
                            value={draftFilters.type}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, type: e.target.value as TypeFilter }))}
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                        >
                            <option value="ALL">All types</option>
                            <option value="CLOSED">Closed</option>
                            <option value="OPEN">Open</option>
                        </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-slate-400">Source</span>
                        <select
                            value={draftFilters.source}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, source: e.target.value as SourceFilter }))}
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                        >
                            <option value="ALL">All sources</option>
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="EMERGENCY">Emergency</option>
                        </select>
                    </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                    <p className="text-xs text-slate-500">
                        {hasActiveFilters
                            ? `Showing ${filtered.length} of ${overrides.length} override${overrides.length === 1 ? "" : "s"}`
                            : `${overrides.length} override${overrides.length === 1 ? "" : "s"} total`}
                    </p>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={handleReset}
                            className="h-9 rounded-lg border border-slate-700 px-4 text-sm text-slate-300 transition hover:bg-slate-800"
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={handleApply}
                            className="h-9 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-500"
                        >
                            Apply filters
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Table ─────────────────────────────────────────────── */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-900/80">
                        <tr className="text-xs uppercase text-slate-500">
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Source</th>
                            <th className="px-4 py-3">Starts</th>
                            <th className="px-4 py-3">Ends</th>
                            <th className="px-4 py-3">Reason</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {loading ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-10 text-slate-400">
                                    <div className="flex justify-center">
                                        <Loader label="Loading overrides..." size="sm" inline />
                                    </div>
                                </td>
                            </tr>
                        ) : filtered.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                                    {hasActiveFilters
                                        ? "No overrides match your filters."
                                        : 'No overrides yet. Click "Create Override" to add one.'}
                                </td>
                            </tr>
                        ) : (
                            filtered.map((c) => (
                                <tr key={c.id} className="hover:bg-slate-800/40">
                                    <td className="px-4 py-3">
                                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.type === "CLOSED"
                                            ? "border-rose-500/30 bg-rose-500/10 text-rose-300"
                                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                                            }`}>
                                            {TYPE_LABEL[c.type] ?? c.type}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${c.source === "EMERGENCY"
                                            ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                            : "border-slate-500/30 bg-slate-500/10 text-slate-300"
                                            }`}>
                                            {SOURCE_LABEL[c.source] ?? c.source}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-300">{formatClosureDateTime(c.startsAt)}</td>
                                    <td className="px-4 py-3 text-slate-300">{formatClosureDateTime(c.endsAt)}</td>
                                    <td className="px-4 py-3 text-slate-400">
                                        <span className="line-clamp-2 max-w-md">{c.reason || "—"}</span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end">
                                            {deletingId === c.id ? (
                                                <Loader label="Deleting..." size="sm" inline />
                                            ) : (
                                                <ActionMenu
                                                    items={[
                                                        {
                                                            label: "Edit",
                                                            onClick: () => openEdit(c),
                                                        },
                                                        {
                                                            label: "Delete",
                                                            onClick: () => handleDelete(c.id),
                                                            danger: true,
                                                        },
                                                    ]}
                                                />
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <OverrideFormModal
                    serviceId={serviceId}
                    existing={editing}
                    onClose={() => { setShowModal(false); setEditing(null); }}
                    onSaved={onSaved}
                />
            )}
        </section>
    );
}