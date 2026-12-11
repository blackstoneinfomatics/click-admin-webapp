"use client";

import { useState } from "react";
import VehicleDocumentationTab from "./components/vehicle-documentation-tab";
import VehicleMakesTab from "./components/vehicle-makes-tab";
import VehicleModelsTab from "./components/vehicle-models-tab";
import VehicleTypesTab from "./components/vehicle-types-tab";

const tabs = [
    { id: "types", label: "Types", Component: VehicleTypesTab },
    { id: "makes", label: "Makes", Component: VehicleMakesTab },
        { id: "models", label: "Models", Component: VehicleModelsTab },
    { id: "documentation", label: "Documentation", Component: VehicleDocumentationTab },
] as const;

const VehicleMasterPage = () => {
    const [activeTab, setActiveTab] = useState<(typeof tabs)[number]["id"]>("types");
    const ActiveTab = tabs.find((tab) => tab.id === activeTab)!.Component;

    return (
        <div className="space-y-6">
            <nav
                aria-label="Vehicle master sections"
                role="tablist"
                className="flex gap-2 overflow-x-auto border-b border-slate-800"
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        id={`vehicle-master-tab-${tab.id}`}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        aria-controls={`vehicle-master-panel-${tab.id}`}
                        onClick={() => setActiveTab(tab.id)}
                        className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
                            activeTab === tab.id
                                ? "border-indigo-500 text-indigo-400"
                                : "border-transparent text-slate-400 hover:text-white"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </nav>
            <section
                id={`vehicle-master-panel-${activeTab}`}
                role="tabpanel"
                aria-labelledby={`vehicle-master-tab-${activeTab}`}
                className="rounded-xl border border-slate-800 bg-[#0C1321] p-6 text-white"
            >
                <ActiveTab />
            </section>
        </div>
    );
};

export default VehicleMasterPage;