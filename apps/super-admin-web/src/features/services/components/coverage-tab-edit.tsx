"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Loader from "@/components/shared/loader";
import type { ServicePoint } from "@click-bike-service/api";
import type { ServiceAreaFormValues } from "@/app/services/_types/service.types";
import { validateServicePoints } from "../utils/boundary";

const ServiceAreaMap = dynamic(
    () => import("@/components/common/service-map/ServiceAreaMap"),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-130 items-center justify-center rounded-xl bg-slate-800">
                <Loader label="Loading map..." />
            </div>
        ),
    }
);

const CHANGE_REASON_MAX = 500;

export function CoverageTabEdit({
    form,
    servicePoints,
    setServicePoints,
    activeServicePointId,
    setActiveServicePointId,
    savingCoverage,
    coverageMessage,
    onSave,
    changeReason,
    onChangeReason,
}: {
    form: ServiceAreaFormValues;
    servicePoints: ServicePoint[];
    setServicePoints: React.Dispatch<React.SetStateAction<ServicePoint[]>>;
    activeServicePointId: string | null;
    setActiveServicePointId: (id: string | null) => void;
    savingCoverage: boolean;
    coverageMessage: string;
    onSave: () => void;
    changeReason: string;
    onChangeReason: (v: string) => void;
}) {
    const trimmedReason = changeReason.trim();
    const validation = validateServicePoints(servicePoints);

    const canSave =
        trimmedReason.length > 0 &&
        !savingCoverage &&
        validation.valid;

    const renameServicePoint = (id: string, name: string) => {
        setServicePoints((prev) => prev.map((sp) => (sp.id === id ? { ...sp, name } : sp)));
    };

    const deleteServicePoint = (id: string) => {
        setServicePoints((prev) => prev.filter((sp) => sp.id !== id));
        if (activeServicePointId === id) setActiveServicePointId(null);
    };

    const totalVertices = servicePoints.reduce((s, sp) => s + sp.polygon.length, 0);

    return (
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold text-white">Service Coverage</h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Each service point is a named coverage polygon. Draw a polygon, name it, done.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onSave}
                    disabled={!canSave}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                    {savingCoverage ? (
                        <Loader label="Saving coverage..." size="sm" inline />
                    ) : (
                        "Save Coverage"
                    )}
                </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-slate-800">
                <ServiceAreaMap
                    servicePoints={servicePoints}
                    onServicePointsChange={setServicePoints}
                    activeServicePointId={activeServicePointId}
                    onActiveServicePointChange={setActiveServicePointId}
                    onPlaceSelect={() => { }}
                    location={{
                        country: form.country,
                        countryCode: form.countryCode,
                        state: form.state,
                        stateCode: form.stateCode,
                        city: form.city,
                    }}
                />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-[#0C1321] p-4">
                    <p className="text-xs text-slate-500">Service Points</p>
                    <p className="mt-1 text-xl font-semibold text-indigo-400">{servicePoints.length}</p>
                </div>
                <div className="rounded-lg bg-[#0C1321] p-4">
                    <p className="text-xs text-slate-500">Polygons</p>
                    <p className="mt-1 text-xl font-semibold text-emerald-400">{servicePoints.length}</p>
                </div>
                <div className="rounded-lg bg-[#0C1321] p-4">
                    <p className="text-xs text-slate-500">Total Vertices</p>
                    <p className="mt-1 text-xl font-semibold text-white">{totalVertices}</p>
                </div>
            </div>

            {/* Service Points list */}
            <div className="mt-6">
                <h3 className="text-sm font-semibold text-white">Service Points</h3>
                <p className="mt-1 text-xs text-slate-500">
                    Each row is a named coverage zone. Rename or delete below.
                </p>
                {servicePoints.length === 0 ? (
                    <p className="mt-3 rounded-lg border border-slate-800 bg-[#0C1321] p-4 text-sm text-slate-400">
                        No service points yet. Click "Draw Service Point" on the map.
                    </p>
                ) : (
                    <div className="mt-3 space-y-2">
                        {servicePoints.map((sp, i) => {
                            const isActive = sp.id === activeServicePointId;
                            const unnamed = !sp.name.trim();
                            const tooFew = sp.polygon.length < 3;
                            const invalid = unnamed || tooFew;
                            return (
                                <div
                                    key={sp.id}
                                    className={`grid grid-cols-1 gap-2 rounded-lg border p-3 sm:grid-cols-12 ${invalid ? "border-rose-500/40 bg-rose-500/5" : isActive ? "border-indigo-500/60 bg-indigo-500/5" : "border-slate-800 bg-[#0C1321]"
                                        }`}
                                >
                                    <div className="sm:col-span-1">
                                        <button
                                            type="button"
                                            onClick={() => setActiveServicePointId(sp.id)}
                                            className={`rounded-md px-2 py-1 text-[11px] font-medium ${isActive ? "bg-indigo-600 text-white" : "border border-slate-700 text-slate-300"}`}
                                        >
                                            {i + 1}
                                        </button>
                                    </div>
                                    <div className="sm:col-span-5">
                                        <label className="block">
                                            <span className="block text-[10px] uppercase text-slate-500">Name</span>
                                            <input
                                                type="text"
                                                value={sp.name}
                                                onChange={(e) => renameServicePoint(sp.id, e.target.value)}
                                                placeholder={`Service Point ${i + 1} name (required)`}
                                                className="mt-1 w-full rounded-md border border-slate-700 bg-[#0C1321] px-2 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
                                            />
                                        </label>
                                    </div>
                                    <div className="sm:col-span-3">
                                        <span className="block text-[10px] uppercase text-slate-500">Vertices</span>
                                        <p className={`mt-1 text-xs ${tooFew ? "text-rose-300" : "text-slate-300"}`}>
                                            {sp.polygon.length} {tooFew ? "(need ≥3)" : ""}
                                        </p>
                                    </div>
                                    <div className="flex items-end justify-end sm:col-span-3">
                                        <button
                                            type="button"
                                            onClick={() => deleteServicePoint(sp.id)}
                                            className="rounded-md border border-rose-500/40 px-2 py-1 text-[11px] font-medium text-rose-300 hover:bg-rose-500/10"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {!validation.valid && (
                <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    <p className="font-medium">Fix the following before saving:</p>
                    <ul className="mt-1 list-disc pl-5">
                        {validation.issues.map((issue, i) => (
                            <li key={`${issue.servicePointId}-${issue.reason}-${i}`}>
                                {issue.label}:{" "}
                                {issue.reason === "UNNAMED" && "missing name"}
                                {issue.reason === "TOO_FEW_VERTICES" && "needs at least 3 vertices"}
                                {issue.reason === "INVALID" && "invalid"}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <div className="mt-5 space-y-2">
                <label htmlFor="change-reason" className="block text-sm font-medium text-slate-300">
                    Reason for change <span className="text-rose-400">*</span>
                </label>
                <textarea
                    id="change-reason"
                    value={changeReason}
                    onChange={(e) => onChangeReason(e.target.value)}
                    maxLength={CHANGE_REASON_MAX}
                    rows={3}
                    placeholder="Describe why the coverage is changing"
                    className="w-full resize-y rounded-lg border border-slate-700 bg-[#0C1321] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500"
                />
                <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Recorded in the audit log.</span>
                    <span className="text-slate-500">
                        {trimmedReason.length}/{CHANGE_REASON_MAX}
                    </span>
                </div>
            </div>

            {coverageMessage && (
                <div className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                    {coverageMessage}
                </div>
            )}
        </section>
    );
}