"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import Loader from "@/components/shared/loader";
import type { ServiceAreaRecord, ServicePoint } from "@click-bike-service/api";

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

export function CoverageTabView({
    service,
    servicePoints,
}: {
    service: ServiceAreaRecord;
    servicePoints: ServicePoint[];
}) {
    const [activeId, setActiveId] = useState<string | null>(null);
    const totalVertices = servicePoints.reduce((s, sp) => s + sp.polygon.length, 0);

    return (
        <>
            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
                <h2 className="text-lg font-semibold text-white">Service Coverage Map</h2>
                <p className="mt-1 text-sm text-slate-400">
                    Read-only. Each polygon is a named service point.
                </p>
                <div className="mt-4 overflow-hidden rounded-xl border border-slate-800">
                    <ServiceAreaMap
                        servicePoints={servicePoints}
                        onServicePointsChange={() => { }}
                        activeServicePointId={activeId}
                        onActiveServicePointChange={setActiveId}
                        onPlaceSelect={() => { }}
                        location={{
                            country: service.country,
                            countryCode: service.countryCode,
                            state: service.state,
                            stateCode: service.stateCode,
                            city: service.city,
                        }}
                        readOnly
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
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
                <h2 className="mb-4 text-lg font-semibold text-white">Service Points</h2>
                {servicePoints.length === 0 ? (
                    <p className="rounded-lg border border-slate-800 bg-[#0C1321] p-4 text-sm text-slate-400">
                        No service points saved.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-800 text-xs uppercase text-slate-500">
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Vertices</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {servicePoints.map((sp, i) => (
                                    <tr
                                        key={sp.id}
                                        className="cursor-pointer hover:bg-slate-800/40"
                                        onClick={() => setActiveId(sp.id)}
                                    >
                                        <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                                        <td className="px-4 py-3 text-slate-200">
                                            {sp.name?.trim() || <span className="text-rose-300">Unnamed</span>}
                                        </td>
                                        <td className="px-4 py-3 text-slate-400">{sp.polygon.length}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );
}

//apps/super-admin-web/src/features/components/coverage-tab-view.tsx