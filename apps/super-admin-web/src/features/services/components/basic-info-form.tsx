"use client";

import type { ServiceAreaFormValues } from "@/app/services/_types/service.types";
import { inputClass, inputReadonly } from "../constants";

export function BasicInfoForm({
    form,
    updateField,
}: {
    form: ServiceAreaFormValues;
    updateField: <K extends keyof ServiceAreaFormValues>(
        key: K,
        value: ServiceAreaFormValues[K]
    ) => void;
}) {
    return (
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <h2 className="text-lg font-semibold text-white">Basic Information</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">Service Area Name</span>
                    <input
                        value={form.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">Service Area Code</span>
                    <input value={form.code} readOnly className={inputReadonly} />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">Country</span>
                    <input
                        value={form.country}
                        onChange={(e) => updateField("country", e.target.value)}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">Country Code</span>
                    <input
                        value={form.countryCode}
                        maxLength={2}
                        onChange={(e) => updateField("countryCode", e.target.value.toUpperCase())}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">State</span>
                    <input
                        value={form.state}
                        onChange={(e) => updateField("state", e.target.value)}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">State Code</span>
                    <input
                        value={form.stateCode}
                        maxLength={10}
                        onChange={(e) => updateField("stateCode", e.target.value.toUpperCase())}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">City</span>
                    <input
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                        className={inputClass}
                    />
                </label>
                <label className="block space-y-2">
                    <span className="text-sm font-medium text-slate-300">Timezone (read-only)</span>
                    <input value={form.timezone} readOnly className={inputReadonly} />
                </label>
            </div>
        </section>
    );
}


//apps/super-admin-web/src/features/components/basic-info-form.tsx