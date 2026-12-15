"use client";

import { useState } from "react";
import Loader from "@/components/shared/loader";
import {
    vehicleModelService,
    type VehicleModel,
    type VehicleMasterStatus,
} from "@click-bike-service/api";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

export interface MakeOption {
    id: string;
    name: string;
    code: string;
}

export interface TypeOption {
    id: string;
    name: string;
    code: string;
}

export function VehicleModelFormModal({
    existing,
    makes,
    types,
    onClose,
    onSaved,
}: {
    existing?: VehicleModel | null;
    makes: MakeOption[];
    types: TypeOption[];
    onClose: () => void;
    onSaved: () => void;
}) {
    const isEdit = !!existing;

    const [name, setName] = useState(existing?.name ?? "");
    const [description, setDescription] = useState(existing?.description ?? "");
    const [vehicleMakeId, setVehicleMakeId] = useState(existing?.vehicleMakeId ?? "");
    const [vehicleTypeId, setVehicleTypeId] = useState(existing?.vehicleTypeId ?? "");
    const [status, setStatus] = useState<VehicleMasterStatus>(
        existing?.status ?? "ACTIVE"
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const validate = (): string | null => {
        if (!name.trim()) return "Name is required.";
        if (name.trim().length > 100) return "Name must be 100 characters or fewer.";
        if (!vehicleMakeId) return "Make is required.";
        if (!vehicleTypeId) return "Type is required.";
        if (description.length > 500) return "Description must be 500 characters or fewer.";
        return null;
    };

    const handleSubmit = async () => {
        setError("");
        const v = validate();
        if (v) { setError(v); return; }

        setSaving(true);

        try {
            if (isEdit && existing) {
                await vehicleModelService.update(existing.id, {
                    name: name.trim(),
                    description: description.trim() || undefined,
                    vehicleMakeId,
                    vehicleTypeId,
                });

                if (status !== existing.status) {
                    await vehicleModelService.updateStatus(existing.id, { status });
                }
            } else {
                const created = await vehicleModelService.create({
                    name: name.trim(),
                    description: description.trim() || undefined,
                    vehicleMakeId,
                    vehicleTypeId,
                });

                if (status === "INACTIVE" && created?.data?.id) {
                    await vehicleModelService.updateStatus(created.data.id, {
                        status: "INACTIVE",
                    });
                }
            }
            onSaved();
        } catch (e: any) {
            const statusCode = getHttpStatus(e);
            if (statusCode === 429) {
                setError("Too many requests. Please wait a minute and try again.");
            } else {
                const msg = e?.response?.data?.message ?? e?.message ?? "Could not save vehicle model.";
                setError(Array.isArray(msg) ? msg.join(", ") : String(msg));
            }
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            {isEdit ? "Edit Vehicle Model" : "Create Vehicle Model"}
                        </h3>
                        <p className="text-xs text-slate-400">e.g. Camry, Civic, Model 3</p>
                    </div>
                    <button type="button" onClick={onClose} disabled={saving}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50">
                        Cancel
                    </button>
                </div>

                <div className="space-y-4 p-5">
                    {error && (
                        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200 shadow-lg">
                            <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-300">!</span>
                            <span className="flex-1">{error}</span>
                        </div>
                    )}

                    <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-400">
                            Name <span className="text-rose-400">*</span>
                        </span>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Camry"
                            maxLength={100}
                            className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                        />
                    </label>

                    {isEdit && existing?.code && (
                        <div className="block">
                            <span className="mb-1.5 block text-xs font-medium text-slate-400">
                                Code (read-only)
                            </span>
                            <input
                                type="text"
                                value={existing.code}
                                readOnly
                                disabled
                                className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 font-mono text-sm text-slate-400 outline-none cursor-not-allowed opacity-70"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Auto-generated by the system. Cannot be changed.
                            </p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">


                        <label className="block">
                            <span className="mb-1.5 block text-xs font-medium text-slate-400">
                                Type <span className="text-rose-400">*</span>
                            </span>
                            <select
                                value={vehicleTypeId}
                                onChange={(e) => setVehicleTypeId(e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                            >
                                <option value="">Select type…</option>
                                {types.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.name} ({t.code})
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-medium text-slate-400">
                                Make <span className="text-rose-400">*</span>
                            </span>
                            <select
                                value={vehicleMakeId}
                                onChange={(e) => setVehicleMakeId(e.target.value)}
                                className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                            >
                                <option value="">Select make…</option>
                                {makes.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.name} ({m.code})
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-400">
                            Description (optional)
                        </span>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            maxLength={500}
                            placeholder="e.g. Toyota midsize sedan"
                            className="w-full resize-y rounded-lg border border-slate-700 bg-[#111c2e] px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                        />
                        <div className="mt-1 text-right text-xs text-slate-500">
                            {description.length}/500
                        </div>
                    </label>

                    {isEdit && (
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-medium text-slate-400">Status</span>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as VehicleMasterStatus)}
                                className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500"
                            >
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                            <p className="mt-1 text-xs text-slate-500">
                                Saved via a separate status endpoint.
                            </p>
                        </label>
                    )}
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-800 px-5 py-4">
                    <button type="button" onClick={onClose} disabled={saving}
                        className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50">
                        Cancel
                    </button>
                    <button type="button" onClick={handleSubmit} disabled={saving}
                        className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
                        {saving ? (
                            <Loader label="Saving..." size="sm" inline />
                        ) : isEdit ? (
                            "Update Model"
                        ) : (
                            "Create Model"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}