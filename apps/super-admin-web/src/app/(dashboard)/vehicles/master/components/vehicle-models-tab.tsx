"use client";

import { useCallback, useEffect, useState } from "react";
import ActionMenu from "@/components/shared/action-menu";
import Loader from "@/components/shared/loader";
import { StatusToggle } from "@/components/common/data-table/DataTable";
import {
    vehicleModelService,
    vehicleMakeService,
    vehiclesService,
    type VehicleModel,
    type VehicleMasterStatus,
} from "@click-bike-service/api";
import {
    VehicleModelFormModal,
    type MakeOption,
    type TypeOption,
} from "./vehicle-models-form-modal";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

type StatusFilter = VehicleMasterStatus | "ALL";

interface FilterState {
    search: string;
    status: StatusFilter;
    vehicleMakeId: string;
    vehicleTypeId: string;
}

const EMPTY_FILTERS: FilterState = {
    search: "",
    status: "ALL",
    vehicleMakeId: "",
    vehicleTypeId: "",
};

export function VehicleModelsTab() {
    const [items, setItems] = useState<VehicleModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editing, setEditing] = useState<VehicleModel | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    const [makes, setMakes] = useState<MakeOption[]>([]);
    const [types, setTypes] = useState<TypeOption[]>([]);
    const [lookupsLoading, setLookupsLoading] = useState(true);
    const [lookupsError, setLookupsError] = useState("");

    const [draftFilters, setDraftFilters] = useState<FilterState>(EMPTY_FILTERS);
    const [appliedFilters, setAppliedFilters] = useState<FilterState>(EMPTY_FILTERS);

    /* ── Load makes + types once ─────────────────────────────────────── */
    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                setLookupsLoading(true);
                setLookupsError("");

                const [makesRes, typesRes] = await Promise.all([
                    vehicleMakeService.list({ limit: 100 }),
                    vehiclesService.listTypes({ limit: 100 }),
                ]);

                if (cancelled) return;

                // 🔍 Debug — remove after verifying
                console.log("[lookups] makes raw:", makesRes);
                console.log("[lookups] types raw:", typesRes);

                // Makes: vehicleMakeService.list() → { data: { items: [...] } }
                const makesItems: any[] =
                    (makesRes as any)?.data?.items ??
                    (Array.isArray((makesRes as any)?.data) ? (makesRes as any).data : []) ??
                    [];

                // Types: vehiclesService.listTypes() → { data: { items: [...] } } (probably)
                const typesItems: any[] =
                    (typesRes as any)?.data?.items ??
                    (Array.isArray((typesRes as any)?.data) ? (typesRes as any).data : []) ??
                    (Array.isArray(typesRes) ? (typesRes as any) : []) ??
                    [];

                setMakes(
                    makesItems
                        .map((m: any) => ({
                            id: m.id ?? m._id,
                            name: m.name,
                            code: m.code,
                        }))
                        .filter((m) => m.id)
                );

                setTypes(
                    typesItems
                        .map((t: any) => ({
                            id: t.id ?? t._id,
                            name: t.name,
                            code: t.code,
                        }))
                        .filter((t) => t.id)
                );
            } catch (e: any) {
                if (cancelled) return;
                console.error("[lookups] failed:", e);
                setLookupsError(e?.message || "Could not load makes or types.");
            } finally {
                if (!cancelled) setLookupsLoading(false);
            }
        })();

        return () => { cancelled = true; };
    }, []);

    /* ── Fetch models ────────────────────────────────────────────────── */
    const fetchItems = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const res = await vehicleModelService.list({
                search: appliedFilters.search || undefined,
                status: appliedFilters.status === "ALL" ? undefined : appliedFilters.status,
                vehicleMakeId: appliedFilters.vehicleMakeId || undefined,
                vehicleTypeId: appliedFilters.vehicleTypeId || undefined,
            });
            setItems(res.data?.items ?? []);
        } catch (e: any) {
            console.error("Fetch vehicle models failed:", e);
            const status = getHttpStatus(e);
            setError(
                status === 429
                    ? "Too many requests. Please wait a minute."
                    : e?.message || "Could not load vehicle models."
            );
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const hasActiveFilters =
        appliedFilters.search !== "" ||
        appliedFilters.status !== "ALL" ||
        appliedFilters.vehicleMakeId !== "" ||
        appliedFilters.vehicleTypeId !== "";

    /* ── Toggle status ───────────────────────────────────────────────── */
    const handleToggleStatus = async (row: VehicleModel) => {
        const next: VehicleMasterStatus =
            row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        const previous = row.status;

        setItems((prev) =>
            prev.map((r) => (r.id === row.id ? { ...r, status: next } : r))
        );
        setTogglingId(row.id);

        try {
            await vehicleModelService.updateStatus(row.id, { status: next });
        } catch (e: any) {
            setItems((prev) =>
                prev.map((r) => (r.id === row.id ? { ...r, status: previous } : r))
            );
            const status = getHttpStatus(e);
            setError(
                status === 429
                    ? "Too many requests. Please wait a minute."
                    : e?.message || "Could not update status."
            );
        } finally {
            setTogglingId(null);
        }
    };

    /* ── Delete ─────────────────────────────────────────────────────── */
    const handleDelete = async (id: string) => {
        if (!window.confirm("Delete this vehicle model?")) return;
        setDeletingId(id);
        try {
            await vehicleModelService.archive(id);
            setItems((prev) => prev.filter((r) => r.id !== id));
        } catch (e: any) {
            const status = getHttpStatus(e);
            setError(
                status === 429
                    ? "Too many requests. Please wait a minute."
                    : e?.message || "Could not delete vehicle model."
            );
        } finally {
            setDeletingId(null);
        }
    };

    const openCreate = () => { setEditing(null); setShowModal(true); };
    const openEdit = (r: VehicleModel) => { setEditing(r); setShowModal(true); };
    const onSaved = async () => {
        setShowModal(false);
        setEditing(null);
        await fetchItems();
    };

    const makeName = (id: string) => makes.find((m) => m.id === id)?.name ?? "—";
    const typeName = (id: string) => types.find((t) => t.id === id)?.name ?? "—";

    return (
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-white">Vehicle Models</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Manage models (Camry, Civic, Model 3, etc.) linked to a make and type.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openCreate}
                    disabled={lookupsLoading || !makes.length || !types.length}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                    title={
                        lookupsLoading
                            ? "Loading makes/types..."
                            : !makes.length
                                ? "No makes available"
                                : !types.length
                                    ? "No types available"
                                    : undefined
                    }
                >
                    + Create Model
                </button>
            </div>

            {lookupsError && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200 shadow-lg">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-300">!</span>
                    <span className="flex-1">
                        {lookupsError} — Make/Type filters will be empty.
                    </span>
                </div>
            )}

            {error && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 shadow-lg">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-300">!</span>
                    <span className="flex-1">{error}</span>
                </div>
            )}

            {/* Filters */}
            <div className="mt-4 space-y-3 rounded-xl border border-slate-800 bg-[#0c1626] p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                    <label className="flex flex-col gap-1.5 md:col-span-2">
                        <span className="text-xs font-medium text-slate-400">Search</span>
                        <input
                            type="search"
                            value={draftFilters.search}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, search: e.target.value }))}
                            placeholder="Search by name, code, description..."
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                        />
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-slate-400">Status</span>
                        <select
                            value={draftFilters.status}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, status: e.target.value as StatusFilter }))}
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                        >
                            <option value="ALL">All</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-slate-400">Make</span>
                        <select
                            value={draftFilters.vehicleMakeId}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, vehicleMakeId: e.target.value }))}
                            disabled={lookupsLoading || !makes.length}
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500 disabled:opacity-50"
                        >
                            <option value="">{lookupsLoading ? "Loading…" : "All makes"}</option>
                            {makes.map((m) => (
                                <option key={m.id} value={m.id}>{m.name}</option>
                            ))}
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5 md:col-span-2">
                        <span className="text-xs font-medium text-slate-400">Type</span>
                        <select
                            value={draftFilters.vehicleTypeId}
                            onChange={(e) => setDraftFilters((p) => ({ ...p, vehicleTypeId: e.target.value }))}
                            disabled={lookupsLoading || !types.length}
                            className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500 disabled:opacity-50"
                        >
                            <option value="">{lookupsLoading ? "Loading…" : "All types"}</option>
                            {types.map((t) => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                        {!lookupsLoading && types.length === 0 && (
                            <p className="mt-1 text-xs text-amber-400">
                                No vehicle types found. Create one in the Types tab first.
                            </p>
                        )}
                    </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                    <p className="text-xs text-slate-500">
                        {hasActiveFilters
                            ? `Showing ${items.length} of the catalog`
                            : `${items.length} model${items.length === 1 ? "" : "s"} total`}
                    </p>
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => { setDraftFilters(EMPTY_FILTERS); setAppliedFilters(EMPTY_FILTERS); }}
                            className="h-9 rounded-lg border border-slate-700 px-4 text-sm text-slate-300 transition hover:bg-slate-800"
                        >
                            Reset
                        </button>
                        <button
                            type="button"
                            onClick={() => setAppliedFilters({ ...draftFilters })}
                            className="h-9 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white transition hover:bg-indigo-500"
                        >
                            Apply filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-900/80">
                        <tr className="text-xs uppercase text-slate-500">
                            <th className="px-4 py-3">Code</th>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Make</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Description</th>
                            <th className="px-4 py-3">Active</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-10 text-slate-400">
                                    <div className="flex justify-center">
                                        <Loader label="Loading vehicle models..." size="sm" inline />
                                    </div>
                                </td>
                            </tr>
                        ) : items.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                                    {hasActiveFilters
                                        ? "No vehicle models match your filters."
                                        : 'No vehicle models yet. Click "Create Model".'}
                                </td>
                            </tr>
                        ) : (
                            items.map((r) => {
                                const isActive = r.status === "ACTIVE";
                                return (
                                    <tr key={r.id} className="hover:bg-slate-800/40">
                                        <td className="px-4 py-3">
                                            <span className="rounded-md bg-slate-800 px-2 py-0.5 font-mono text-xs text-indigo-300">
                                                {r.code}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-white">{r.name}</td>
                                        <td className="px-4 py-3 text-slate-300">
                                            {r.vehicleMake?.name ?? makeName(r.vehicleMakeId)}
                                        </td>
                                        <td className="px-4 py-3 text-slate-300">
                                            {r.vehicleType?.name ?? typeName(r.vehicleTypeId)}
                                        </td>
                                        <td className="px-4 py-3 text-slate-400">
                                            <span className="line-clamp-2 max-w-md">
                                                {r.description || "—"}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <StatusToggle
                                                    isActive={isActive}
                                                    onToggle={() => handleToggleStatus(r)}
                                                    loading={togglingId === r.id}
                                                />
                                                <span className={`text-xs font-medium ${isActive ? "text-emerald-400" : "text-slate-500"}`}>
                                                    {isActive ? "Active" : "Inactive"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex justify-end">
                                                {deletingId === r.id ? (
                                                    <Loader label="Deleting..." size="sm" inline />
                                                ) : (
                                                    <ActionMenu items={[
                                                        { label: "Edit", onClick: () => openEdit(r) },
                                                        { label: "Delete", onClick: () => handleDelete(r.id), danger: true },
                                                    ]} />
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <VehicleModelFormModal
                    existing={editing}
                    makes={makes}
                    types={types}
                    onClose={() => { setShowModal(false); setEditing(null); }}
                    onSaved={onSaved}
                />
            )}
        </section>
    );
}

export default VehicleModelsTab;