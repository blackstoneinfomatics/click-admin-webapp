"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { serviceAreaService, type ServiceAreaRecord, type ServicePoint } from "@click-bike-service/api";

import { PageHeader } from "@/features/services/components/page-header";
import { ServiceTabs, VIEW_TABS } from "@/features/services/components/service-tabs";
import { BasicInfoDisplay } from "@/features/services/components/basic-info-display";
import { CoverageTabView } from "@/features/services/components/coverage-tab-view";
import { HistoryTab } from "@/features/services/components/history-tab";
import { OperatingHoursTabView } from "@/features/services/components/operating-hours-tab-view";

import { parseServicePointsFromBoundary } from "@/features/services/utils/boundary";
import type { ServiceAreaViewTab } from "@/features/services/types";
import { normalizeWeeklySchedule } from "@/features/services/constants";

export default function ViewServiceAreaPage() {
    const params = useParams<{ id: string }>();
    const serviceId = params.id;

    const [service, setService] = useState<ServiceAreaRecord | null>(null);
    const [servicePoints, setServicePoints] = useState<ServicePoint[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState<ServiceAreaViewTab>("basic");

    useEffect(() => {
        async function load() {
            try {
                setLoading(true);
                setError("");

                // Basic info
                const result = await serviceAreaService.getById(serviceId);
                const found = result.data;
                setService(found);

                // Coverage — authoritative source
                try {
                    const boundaryRes = await serviceAreaService.getBoundary(serviceId);
                    console.log("[view] GET /boundary:", JSON.stringify(boundaryRes.data, null, 2));
                    setServicePoints(parseServicePointsFromBoundary(boundaryRes.data.boundary));
                } catch (bErr) {
                    console.warn("getBoundary failed, using getById.boundary:", bErr);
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
                mode="view"
                title={service.name}
                subtitle={
                    <>
                        Code: {service.code} · {service.city}, {service.state} · {service.country}
                    </>
                }
                serviceId={service.id}
            />

            <ServiceTabs<ServiceAreaViewTab>
                active={activeTab}
                onChange={setActiveTab}
                tabs={VIEW_TABS as { id: ServiceAreaViewTab; label: string }[]}
            />

            {error && (
                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
                    {error}
                </div>
            )}

            {activeTab === "basic" && <BasicInfoDisplay service={service} />}

            {activeTab === "coverage" && (
                <CoverageTabView service={service} servicePoints={servicePoints} />
            )}

            {activeTab === "operatingHours" && (
                <OperatingHoursTabView
                    serviceId={service.id}
                    initialIs24x7={service.is24x7}
                    initialSchedule={normalizedSchedule}
                />
            )}

            {activeTab === "holidays" && (
                <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
                    <h2 className="text-base font-semibold text-white">Holidays / Emergency Closure</h2>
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

            {activeTab === "history" && <HistoryTab serviceId={service.id} />}
        </div>
    );
}//apps/super-admin-web/src/app/(dashboard)/services/[id]/page.tsx