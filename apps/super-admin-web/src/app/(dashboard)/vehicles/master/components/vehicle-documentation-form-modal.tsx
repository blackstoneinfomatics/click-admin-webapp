"use client";

import { useState } from "react";
import Loader from "@/components/shared/loader";
import {
    vehicleDocumentTypeService,
    type VehicleDocumentType,
    type CreateVehicleDocumentTypePayload,
    type VehicleMasterStatus,
} from "@click-bike-service/api";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

function slugifyCode(input: string): string {
    return input
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "")
        .slice(0, 100);
}

export function DocumentationFormModal({
    existing,
    onClose,
    onSaved,
}: {
    existing?: VehicleDocumentType | null;
    onClose: () => void;
    onSaved: () => void;
}) {
    const isEdit = !!existing;

    const [name, setName] = useState(existing?.name ?? "");
    const [code, setCode] = useState(existing?.code ?? "");
    const [codeTouched, setCodeTouched] = useState(isEdit);
    const [description, setDescription] = useState(existing?.description ?? "");
    const [isMandatory, setIsMandatory] = useState(existing?.isMandatory ?? false);
    const [requiresExpiry, setRequiresExpiry] = useState(existing?.requiresExpiry ?? false);

    // Status — only on edit, sent via dedicated endpoint
    const [status, setStatus] = useState<VehicleMasterStatus>(
        existing?.status ?? "ACTIVE"
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleNameChange = (value: string) => {
        setName(value);
        if (!codeTouched) setCode(slugifyCode(value));
    };

    const validate = (): string | null => {
        if (!name.trim()) return "Name is required.";
        if (name.trim().length > 100) return "Name must be 100 characters or fewer.";
        if (!isEdit && !code.trim()) return "Code is required.";
        if (!isEdit && !/^[A-Z0-9_]+$/.test(code.trim()))
            return "Code must contain only uppercase letters, numbers, and underscores.";
        if (!isEdit && code.trim().length > 100) return "Code must be 100 characters or fewer.";
        if (description.length > 1000) return "Description must be 1000 characters or fewer.";
        return null;
    };

    const handleSubmit = async () => {
        setError("");
        const v = validate();
        if (v) { setError(v); return; }

        setSaving(true);

        try {
            if (isEdit && existing) {
                // Update — NO code, NO status (both use separate routes)
                await vehicleDocumentTypeService.update(existing.id, {
                    name: name.trim(),
                    description: description.trim() || undefined,
                    isMandatory,
                    requiresExpiry,
                });

                if (status !== existing.status) {
                    await vehicleDocumentTypeService.updateStatus(existing.id, { status });
                }
            } else {
                // Create — with code, name, description, isMandatory, requiresExpiry
                // (status is NOT in the create DTO — must PATCH after)
                const created = await vehicleDocumentTypeService.create({
                    name: name.trim(),
                    code: code.trim(),
                    description: description.trim() || undefined,
                    isMandatory,
                    requiresExpiry,
                } as CreateVehicleDocumentTypePayload);

                // If the user selected INACTIVE on create, flip status via PATCH
                if (status === "INACTIVE" && created?.data?.id) {
                    await vehicleDocumentTypeService.updateStatus(created.data.id, {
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
                const msg = e?.response?.data?.message ?? e?.message ?? "Could not save document type.";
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
                            {isEdit ? "Edit Document Type" : "Create Document Type"}
                        </h3>
                        <p className="text-xs text-slate-400">
                            Define a document type used for driver/rider verification.
                        </p>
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

                    {/* Name */}
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-400">
                            Name <span className="text-rose-400">*</span>
                        </span>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="e.g. Driving License"
                            maxLength={100}
                            className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                        />
                    </label>

                    {/* Code — only on create */}
                    {!isEdit && (
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-medium text-slate-400">
                                Code <span className="text-rose-400">*</span>
                            </span>
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => {
                                    setCodeTouched(true);
                                    setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"));
                                }}
                                placeholder="e.g. DRIVING_LICENSE"
                                maxLength={100}
                                className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 font-mono text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                            />
                            <p className="mt-1 text-xs text-slate-500">
                                Auto-generated from the name. Immutable after creation.
                            </p>
                        </label>
                    )}

                    {/* Description */}
                    <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-400">
                            Description (optional)
                        </span>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={3}
                            maxLength={1000}
                            placeholder="Help text shown to the uploader"
                            className="w-full resize-y rounded-lg border border-slate-700 bg-[#111c2e] px-3 py-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-indigo-500"
                        />
                        <div className="mt-1 text-right text-xs text-slate-500">
                            {description.length}/1000
                        </div>
                    </label>

                    {/* Toggles */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                            <div>
                                <p className="text-sm font-medium text-slate-200">Mandatory</p>
                                <p className="text-xs text-slate-500">Required from every uploader</p>
                            </div>
                            <button type="button" role="switch" aria-checked={isMandatory}
                                onClick={() => setIsMandatory((v) => !v)}
                                className={`relative h-6 w-11 shrink-0 rounded-full transition ${isMandatory ? "bg-rose-600" : "bg-slate-600"}`}>
                                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${isMandatory ? "left-6" : "left-1"}`} />
                            </button>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0C1321] p-4">
                            <div>
                                <p className="text-sm font-medium text-slate-200">Requires Expiry</p>
                                <p className="text-xs text-slate-500">Uploader must provide a valid expiry date</p>
                            </div>
                            <button type="button" role="switch" aria-checked={requiresExpiry}
                                onClick={() => setRequiresExpiry((v) => !v)}
                                className={`relative h-6 w-11 shrink-0 rounded-full transition ${requiresExpiry ? "bg-amber-600" : "bg-slate-600"}`}>
                                <span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${requiresExpiry ? "left-6" : "left-1"}`} />
                            </button>
                        </div>
                    </div>

                    {/* Status — only on edit */}
                    {isEdit && (
                        <label className="block">
                            <span className="mb-1.5 block text-xs font-medium text-slate-400">Status</span>
                            <select value={status} onChange={(e) => setStatus(e.target.value as VehicleMasterStatus)}
                                className="h-10 w-full rounded-lg border border-slate-700 bg-[#111c2e] px-3 text-sm text-slate-100 outline-none focus:border-indigo-500">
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
                            "Update Document Type"
                        ) : (
                            "Create Document Type"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}