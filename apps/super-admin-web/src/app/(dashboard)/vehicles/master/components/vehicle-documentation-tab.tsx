"use client";

import { useCallback, useEffect, useState } from "react";
import ActionMenu from "@/components/shared/action-menu";
import Loader from "@/components/shared/loader";
import { StatusToggle } from "@/components/common/data-table/DataTable";
import {
  vehicleDocumentTypeService,
  type VehicleDocumentType,
  type VehicleMasterStatus,
} from "@click-bike-service/api";
import { DocumentationFormModal } from "./vehicle-documentation-form-modal";

function getHttpStatus(e: any): number | undefined {
  return e?.status ?? e?.statusCode ?? e?.response?.status;
}

type StatusFilter = VehicleMasterStatus | "ALL";
type BoolFilter = "ALL" | "YES" | "NO";

interface FilterState {
  search: string;
  status: StatusFilter;
  isMandatory: BoolFilter;
  requiresExpiry: BoolFilter;
}

const EMPTY_FILTERS: FilterState = {
  search: "",
  status: "ALL",
  isMandatory: "ALL",
  requiresExpiry: "ALL",
};

function mapBoolFilter(v: BoolFilter): boolean | undefined {
  if (v === "YES") return true;
  if (v === "NO") return false;
  return undefined;
}

export function VehicleDocumentationTab() {
  const [items, setItems] = useState<VehicleDocumentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<VehicleDocumentType | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [draftFilters, setDraftFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(EMPTY_FILTERS);

  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await vehicleDocumentTypeService.list({
        search: appliedFilters.search || undefined,
        status: appliedFilters.status === "ALL" ? undefined : appliedFilters.status,
        isMandatory: mapBoolFilter(appliedFilters.isMandatory),
        requiresExpiry: mapBoolFilter(appliedFilters.requiresExpiry),
      });
      setItems(res.data?.items ?? []);
    } catch (e: any) {
      console.error("Fetch document types failed:", e);
      const status = getHttpStatus(e);
      setError(
        status === 429
          ? "Too many requests. Please wait a minute."
          : e?.message || "Could not load document types."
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
    appliedFilters.isMandatory !== "ALL" ||
    appliedFilters.requiresExpiry !== "ALL";

  /** Optimistic toggle: flip local state, PATCH status, rollback on failure */
  const handleToggleStatus = async (row: VehicleDocumentType) => {
    const next: VehicleMasterStatus =
      row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    const previous = row.status;

    // Optimistic update
    setItems((prev) =>
      prev.map((r) => (r.id === row.id ? { ...r, status: next } : r))
    );
    setTogglingId(row.id);

    try {
      await vehicleDocumentTypeService.updateStatus(row.id, { status: next });
    } catch (e: any) {
      // Rollback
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

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this document type?")) return;
    setDeletingId(id);
    try {
      await vehicleDocumentTypeService.archive(id);
      setItems((prev) => prev.filter((r) => r.id !== id));
    } catch (e: any) {
      const status = getHttpStatus(e);
      setError(
        status === 429
          ? "Too many requests. Please wait a minute."
          : e?.message || "Could not delete document type."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const openCreate = () => { setEditing(null); setShowModal(true); };
  const openEdit = (r: VehicleDocumentType) => { setEditing(r); setShowModal(true); };
  const onSaved = async () => {
    setShowModal(false);
    setEditing(null);
    await fetchItems();
  };

  return (
    <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Document Types</h2>
          <p className="mt-1 text-sm text-slate-400">
            Catalog of document types that can be required from drivers and riders.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          + Create Document Type
        </button>
      </div>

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
            <span className="text-xs font-medium text-slate-400">Mandatory</span>
            <select
              value={draftFilters.isMandatory}
              onChange={(e) => setDraftFilters((p) => ({ ...p, isMandatory: e.target.value as BoolFilter }))}
              className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
            >
              <option value="ALL">All</option>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 md:col-span-2">
            <span className="text-xs font-medium text-slate-400">Requires Expiry</span>
            <select
              value={draftFilters.requiresExpiry}
              onChange={(e) => setDraftFilters((p) => ({ ...p, requiresExpiry: e.target.value as BoolFilter }))}
              className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
            >
              <option value="ALL">All</option>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
          <p className="text-xs text-slate-500">
            {hasActiveFilters
              ? `Showing ${items.length} of the catalog`
              : `${items.length} document type${items.length === 1 ? "" : "s"} total`}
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
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Mandatory</th>
              <th className="px-4 py-3">Requires Expiry</th>
              <th className="px-4 py-3">Active</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                  <div className="flex justify-center">
                    <Loader label="Loading document types..." size="sm" inline />
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                  {hasActiveFilters
                    ? "No document types match your filters."
                    : 'No document types yet. Click "Create Document Type".'}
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
                    <td className="px-4 py-3 font-medium text-white">
                      {r.name}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      <span className="line-clamp-2 max-w-md">
                        {r.description || "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {r.isMandatory ? (
                        <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-xs text-rose-300">
                          Required
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Optional</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {r.requiresExpiry ? (
                        <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-xs text-amber-300">
                          Yes
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">No</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <StatusToggle
                          isActive={isActive}
                          onToggle={() => handleToggleStatus(r)}
                          loading={togglingId === r.id}
                        />

                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end">
                        {deletingId === r.id ? (
                          <Loader label="Deleting..." size="sm" inline />
                        ) : (
                          <ActionMenu
                            items={[
                              { label: "Edit", onClick: () => openEdit(r) },
                              {
                                label: "Delete",
                                onClick: () => handleDelete(r.id),
                                danger: true,
                              },
                            ]}
                          />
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
        <DocumentationFormModal
          existing={editing}
          onClose={() => { setShowModal(false); setEditing(null); }}
          onSaved={onSaved}
        />
      )}
    </section>
  );
}

export default VehicleDocumentationTab;