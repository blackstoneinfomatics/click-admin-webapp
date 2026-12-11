"use client";

import type { ServiceAreaRecord } from "@click-bike-service/api";
import { formatDate } from "../utils/format";
import { ReadField } from "./read-field";
import { StatusBadge } from "./status-badge";

export function BasicInfoDisplay({ service }: { service: ServiceAreaRecord }) {
    return (
        <>
            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
                <h2 className="mb-5 text-lg font-semibold text-white">Basic Information</h2>
                <div className="grid gap-5 md:grid-cols-2">
                    <ReadField label="Service Area Name" value={service.name} />
                    <ReadField label="Service Area Code" value={service.code} />
                    <ReadField label="Country" value={service.country} />
                    <ReadField label="Country Code" value={service.countryCode} />
                    <ReadField label="State" value={service.state} />
                    <ReadField label="State Code" value={service.stateCode} />
                    <ReadField label="City" value={service.city} />
                    <ReadField label="Timezone" value={service.timezone} />
                </div>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
                <h2 className="mb-5 text-lg font-semibold text-white">Operating Settings</h2>
                <div className="grid gap-5 md:grid-cols-2">
                    <div className="space-y-1">
                        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Status</p>
                        <StatusBadge status={service.status} />
                    </div>
                    <ReadField label="24/7 Service" value={service.is24x7 ? "Yes" : "No"} />
                    <ReadField label="Created At" value={formatDate(service.createdAt)} />
                    <ReadField label="Last Updated" value={formatDate(service.updatedAt)} />
                </div>
            </section>
        </>
    );
}

//apps/super-admin-web/src/features/components/basic-info-display.tsx