"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { serviceAreaService, type ServiceAreaRecord, type ServicePoint } from "@click-bike-service/api";

import { PageHeader } from "@/features/services/components/page-header";
import { ServiceTabs, EDIT_TABS } from "@/features/services/components/service-tabs";
import { BasicInfoForm } from "@/features/services/components/basic-info-form";
import { CoverageTabEdit } from "@/features/services/components/coverage-tab-edit";
import { DeleteDangerZone } from "@/features/services/components/delete-danger-zone";
import { OperatingHoursTab } from "@/features/services/components/operating-hours-tab";

import {
    buildBoundaryPayload,
    parseServicePointsFromBoundary,
    validateServicePoints,
    verifyRoundTrip,
} from "@/features/services/utils/boundary";
import type { ServiceAreaEditTab } from "@/features/services/types";
import type { ServiceAreaFormValues } from "@/app/services/_types/service.types";
import { normalizeWeeklySchedule } from "@/features/services/constants";

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

export default function EditServicePage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const serviceId = params.id;

    const [service, setService] = useState<ServiceAreaRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [savingCoverage, setSavingCoverage] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");
    const [coverageMessage, setCoverageMessage] = useState("");
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState<ServiceAreaEditTab>("basic");

    const [coverageChangeReason, setCoverageChangeReason] = useState("");

    const [form, setForm] = useState<ServiceAreaFormValues>({
        code: "",
        name: "",
        country: "",
        countryCode: "",
        state: "",
        stateCode: "",
        city: "",
        timezone: "",
        is24x7: false,
        status: "DRAFT",
    });

    const [servicePoints, setServicePoints] = useState<ServicePoint[]>([]);
    const [activeServicePointId, setActiveServicePointId] = useState<string | null>(null);

    const updateField = useCallback(
        <K extends keyof ServiceAreaFormValues>(key: K, value: ServiceAreaFormValues[K]) => {
            setForm((p) => ({ ...p, [key]: value }));
        },
        []
    );

    useEffect(() => {
        async function load() {
            try {
                setLoading(true);
                setError("");
                const result = await serviceAreaService.getById(serviceId);
                const found = result.data;

                setService(found);
                setForm({
                    code: found.code,
                    name: found.name,
                    country: found.country,
                    countryCode: found.countryCode,
                    state: found.state,
                    stateCode: found.stateCode,
                    city: found.city,
                    timezone: found.timezone,
                    is24x7: found.is24x7,
                    status: found.status,
                });

                // Authoritative coverage from dedicated boundary endpoint
                try {
                    const boundaryRes = await serviceAreaService.getBoundary(serviceId);
                    setServicePoints(parseServicePointsFromBoundary(boundaryRes.data.boundary));
                } catch (bErr) {
                    console.warn("getBoundary failed, falling back to getById.boundary:", bErr);
                    setServicePoints(parseServicePointsFromBoundary(found.boundary));
                }
            } catch (err: any) {
                console.error("Load failed:", err);
                setError(err.message || "Could not load service area.");
                setService(null);
            } finally {
                setLoading(false);
            }
        }
        if (serviceId) load();
    }, [serviceId]);

    const handleSaveBasic = async () => {
        setError("");
        setSaveMessage("");
        if (!service) return;

        if (
            !form.name.trim() ||
            !form.country.trim() ||
            !form.countryCode.trim() ||
            !form.state.trim() ||
            !form.stateCode.trim() ||
            !form.city.trim()
        ) {
            setError("Please complete all required fields.");
            return;
        }

        setSaving(true);

        const payload = {
            name: form.name.trim(),
            country: form.country.trim(),
            countryCode: form.countryCode.trim().toUpperCase(),
            state: form.state.trim(),
            stateCode: form.stateCode.trim().toUpperCase(),
            city: form.city.trim(),
        };

        try {
            const result = await serviceAreaService.update(service.id, payload);
            setService(result.data);
            setForm((p) => ({
                ...p,
                name: result.data.name,
                country: result.data.country,
                countryCode: result.data.countryCode,
                state: result.data.state,
                stateCode: result.data.stateCode,
                city: result.data.city,
            }));
            setSaveMessage("Basic information updated successfully.");
        } catch (e: any) {
            console.error("Basic PATCH failed:", e);
            const status = getHttpStatus(e);
            if (status === 429) {
                setError("Too many updates in a short time. Please wait a minute and try again.");
            } else {
                setError(e.message || "Could not update service area.");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleSaveCoverage = async () => {
        setError("");
        setCoverageMessage("");
        if (!service) return;

        const reason = coverageChangeReason.trim();
        if (!reason) {
            setError("Please provide a reason for changing the coverage.");
            return;
        }

        const validation = validateServicePoints(servicePoints);
        if (!validation.valid) {
            const msg = validation.issues
                .map((i) => {
                    if (i.reason === "UNNAMED") return `${i.label}: missing name`;
                    if (i.reason === "TOO_FEW_VERTICES") return `${i.label}: needs at least 3 vertices`;
                    return `${i.label}: ${i.reason}`;
                })
                .join("; ");
            setError(`Fix the following before saving: ${msg}`);
            return;
        }

        // Debug: verify drag → payload → parse round-trip before hitting the API
        verifyRoundTrip(servicePoints);

        setSavingCoverage(true);

        // Build payload from CURRENT state (includes dragged vertices)
        const boundary = buildBoundaryPayload(servicePoints);
        const payload = { boundary, changeReason: reason };
        console.log("[edit] PATCH /boundary payload:", JSON.stringify(payload, null, 2));

        try {
            await serviceAreaService.updateBoundary(service.id, payload);

            // Re-fetch authoritative boundary and hydrate state with it
            const boundaryRes = await serviceAreaService.getBoundary(service.id);
            console.log("[edit] GET /boundary after save:", JSON.stringify(boundaryRes.data, null, 2));

            const fresh = parseServicePointsFromBoundary(boundaryRes.data.boundary);
            setServicePoints(fresh);
            setCoverageMessage("Service coverage saved successfully.");
            setCoverageChangeReason("");
        } catch (e: any) {
            console.error("Boundary PATCH failed:", e);
            const status = getHttpStatus(e);
            if (status === 429) {
                setError("Too many coverage updates in a short time. Please wait a minute and try again.");
            } else {
                setError(e.message || "Could not save service coverage.");
            }
        } finally {
            setSavingCoverage(false);
        }
    };

    const handleDelete = async () => {
        if (!service) return;
        setDeleting(true);
        setError("");
        try {
            await serviceAreaService.archive(service.id);
            router.push("/services");
            router.refresh();
        } catch (e: any) {
            console.error("Delete failed:", e);
            setError(e.message || "Could not delete this service area.");
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-75 items-center justify-center text-sm text-slate-400">
                Loading service area...
            </div>
        );
    }

    if (!service) {
        return (
            <div className="space-y-4 rounded-2xl border border-slate-800 bg-[#111827] p-8">
                <h1 className="text-xl font-semibold text-white">Service area not found</h1>
                <p className="text-sm text-slate-400">{error || "The requested service area could not be found."}</p>
                <Link href="/services" className="text-sm text-indigo-400 hover:text-indigo-300">
                    ← Back to Services
                </Link>
            </div>
        );
    }

    const normalizedSchedule = normalizeWeeklySchedule(service.weeklySchedule);

    return (
        <div className="space-y-6">
            <PageHeader
                mode="edit"
                title="Edit Service Area"
                subtitle="Update basic info and service coverage."
                serviceId={service.id}
            />
            <ServiceTabs<ServiceAreaEditTab>
                active={activeTab}
                onChange={setActiveTab}
                tabs={EDIT_TABS as { id: ServiceAreaEditTab; label: string }[]}
            />

            {error && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
                    {error}
                </div>
            )}

            {activeTab === "basic" && (
                <>
                    <BasicInfoForm form={form} updateField={updateField} />

                    {saveMessage && (
                        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                            {saveMessage}
                        </div>
                    )}

                    <div className="flex justify-end border-t border-slate-800 pt-5">
                        <button
                            type="button"
                            onClick={handleSaveBasic}
                            disabled={saving}
                            className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                        >
                            {saving ? "Saving..." : "Save Basic Information"}
                        </button>
                    </div>

                    <DeleteDangerZone
                        serviceName={service.name}
                        serviceCode={service.code}
                        deleting={deleting}
                        onDelete={handleDelete}
                    />
                </>
            )}

            {activeTab === "coverage" && (
                <CoverageTabEdit
                    form={form}
                    servicePoints={servicePoints}
                    setServicePoints={setServicePoints}
                    activeServicePointId={activeServicePointId}
                    setActiveServicePointId={setActiveServicePointId}
                    savingCoverage={savingCoverage}
                    coverageMessage={coverageMessage}
                    onSave={handleSaveCoverage}
                    changeReason={coverageChangeReason}
                    onChangeReason={setCoverageChangeReason}
                />
            )}

            {activeTab === "operatingHours" && (
                <OperatingHoursTab
                    serviceId={service.id}
                    initialIs24x7={service.is24x7}
                    initialSchedule={normalizedSchedule}
                />
            )}

            {activeTab === "holidays" && (
                <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
                    <h2 className="text-base font-semibold text-white">Holidays / Emergency Closure</h2>
                    <p className="mt-1 text-sm text-slate-400">Read-only.</p>
                    {!service.serviceStop?.enabled ? (
                        <p className="mt-4 rounded-xl border border-slate-800 bg-[#0C1321] p-4 text-sm text-slate-400">
                            No active closure.
                        </p>
                    ) : (
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="rounded-lg bg-[#0C1321] p-4">
                                <p className="text-xs text-slate-500">Scope</p>
                                <p className="mt-1 text-sm text-slate-200">{service.serviceStop.scope}</p>
                            </div>
                            <div className="rounded-lg bg-[#0C1321] p-4">
                                <p className="text-xs text-slate-500">Reason</p>
                                <p className="mt-1 text-sm text-slate-200">{service.serviceStop.reason || "—"}</p>
                            </div>
                            <div className="rounded-lg bg-[#0C1321] p-4">
                                <p className="text-xs text-slate-500">Start Date</p>
                                <p className="mt-1 text-sm text-slate-200">{service.serviceStop.startDate || "—"}</p>
                            </div>
                            <div className="rounded-lg bg-[#0C1321] p-4">
                                <p className="text-xs text-slate-500">End Date</p>
                                <p className="mt-1 text-sm text-slate-200">{service.serviceStop.endDate || "Indefinite"}</p>
                            </div>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}