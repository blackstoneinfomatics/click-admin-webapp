"use client";

import type { ServiceAreaTab } from "../types";

export interface ServiceTabItem<T extends string = ServiceAreaTab> {
    id: T;
    label: string;
}

/** Edit page: 4 tabs — no history. */
export const EDIT_TABS: ServiceTabItem[] = [
    { id: "basic", label: "Basic Information" },
    { id: "coverage", label: "Service Coverage" },
    { id: "operatingHours", label: "Operating Hours" },
    { id: "holidays", label: "Holidays/Emergency Closure" },
];

/** View page: 5 tabs — history is read-only proof. */
export const VIEW_TABS: ServiceTabItem[] = [
    ...EDIT_TABS,
    { id: "history", label: "History" },
];

export function ServiceTabs<T extends string = ServiceAreaTab>({
    active,
    onChange,
    tabs = EDIT_TABS as unknown as ServiceTabItem<T>[],
}: {
    active: T;
    onChange: (t: T) => void;
    tabs?: ServiceTabItem<T>[];
}) {
    return (
        <nav className="sticky top-0 z-30 -mx-4 flex gap-2 overflow-x-auto border-b border-slate-800 bg-[#0C1321]/95 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-xl sm:border sm:px-3">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChange(tab.id)}
                    className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${active === tab.id
                        ? "border-indigo-500 text-indigo-400"
                        : "border-transparent text-slate-400 hover:text-white"
                        }`}
                >
                    {tab.label}
                </button>
            ))}
        </nav>
    );
}