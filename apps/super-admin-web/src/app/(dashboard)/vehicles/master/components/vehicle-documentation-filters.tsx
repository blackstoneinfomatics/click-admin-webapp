"use client";

import type { DocAppliesTo, DocStatus } from "../../_types/vehicle-documentation.types";

export interface DocumentationFilterState {
    search: string;
    appliesTo: DocAppliesTo | "ALL";
    vehicleType: string;
    status: DocStatus | "ALL";
}

export function DocumentationFilters({
    draft, onChange, onApply, onReset, vehicleTypes,
}: {
    draft: DocumentationFilterState;
    onChange: (v: DocumentationFilterState) => void;
    onApply: () => void;
    onReset: () => void;
    vehicleTypes: { code: string; name: string }[];
}) {
    return (
        <section className="space-y-4 rounded-xl border border-slate-800 bg-[#0c1626] p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <label className="flex flex-col gap-1.5 md:col-span-2">
                    <span className="text-xs font-medium text-slate-400">Search</span>
                    <input type="search" value={draft.search}
                        onChange={(e) => onChange({ ...draft, search: e.target.value })}
                        placeholder="Search requirement name..."
                        className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500" />
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-slate-400">Applies to</span>
                    <select value={draft.appliesTo}
                        onChange={(e) => onChange({ ...draft, appliesTo: e.target.value as any })}
                        className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500">
                        <option value="ALL">All</option>
                        <option value="DRIVER">Driver</option>
                        <option value="RIDER">Rider</option>
                        <option value="BOTH">Both</option>
                    </select>
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-slate-400">Vehicle type</span>
                    <select value={draft.vehicleType}
                        onChange={(e) => onChange({ ...draft, vehicleType: e.target.value })}
                        className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500">
                        <option value="">All types</option>
                        {vehicleTypes.map((v) => (
                            <option key={v.code} value={v.code}>{v.name}</option>
                        ))}
                    </select>
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-slate-400">Status</span>
                    <select value={draft.status}
                        onChange={(e) => onChange({ ...draft, status: e.target.value as any })}
                        className="h-10 rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500">
                        <option value="ALL">All</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
                <button type="button" onClick={onReset}
                    className="h-9 rounded-lg border border-slate-700 px-4 text-sm text-slate-300 hover:bg-slate-800">
                    Reset
                </button>
                <button type="button" onClick={onApply}
                    className="h-9 rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-500">
                    Apply filters
                </button>
            </div>
        </section>
    );
}