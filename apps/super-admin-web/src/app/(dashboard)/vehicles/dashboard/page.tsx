import React from "react";
import Link from "next/link";

const masterSections = [
    {
        initials: "TY",
        title: "Vehicle Types",
        summary: "4 sample types",
        examples: ["Bike", "Scooter", "E-bike"],
    },
    {
        initials: "MO",
        title: "Vehicle Models",
        summary: "12 sample models",
        examples: ["Activa 6G", "Splendor Plus", "Jupiter"],
    },
    {
        initials: "MK",
        title: "Vehicle Makes",
        summary: "6 sample makes",
        examples: ["Honda", "Hero", "TVS"],
    },
    {
        initials: "DC",
        title: "Documentation",
        summary: "8 sample document types",
        examples: ["Registration", "Insurance", "Permit"],
    },
];

const operationStatuses = [
    { label: "Active", count: "112", color: "bg-emerald-400" },
    { label: "Maintenance", count: "10", color: "bg-amber-400" },
    { label: "Unavailable", count: "6", color: "bg-rose-400" },
];

const page = () => {
    return (
        <div className="space-y-8">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Vehicle Dashboard</h1>
                    <p className="mt-1 text-sm text-slate-400">
                        Overview of vehicle master data and fleet operations.
                    </p>
                </div>
                <span className="rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1 text-xs font-medium text-blue-300">
                    Sample data
                </span>
            </header>

            <section aria-labelledby="vehicle-master-heading" className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 id="vehicle-master-heading" className="text-lg font-semibold text-white">
                            Vehicle Master
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Browse and manage reference information for your fleet.
                        </p>
                    </div>
                    <Link
                        href="/vehicles/master"
                        className="text-sm font-medium text-blue-300 transition hover:text-blue-200"
                    >
                        Open Vehicle Master
                    </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {masterSections.map((section) => (
                        <Link
                            key={section.title}
                            href="/vehicles/master"
                            className="rounded-xl border border-slate-700 bg-[#0C1321] p-5 transition hover:border-blue-500/60 hover:bg-slate-800/70"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/15 text-sm font-bold text-blue-300">
                                    {section.initials}
                                </span>
                                <span className="text-xs text-slate-500">{section.summary}</span>
                            </div>
                            <h3 className="mt-4 font-semibold text-white">{section.title}</h3>
                            <p className="mt-2 text-sm text-slate-400">
                                {section.examples.join(" · ")}
                            </p>
                            <span className="mt-4 inline-block text-sm font-medium text-blue-300">
                                View section <span aria-hidden="true">→</span>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            <section aria-labelledby="vehicle-operations-heading" className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 id="vehicle-operations-heading" className="text-lg font-semibold text-white">
                            Vehicle Operations
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Sample fleet availability snapshot.
                        </p>
                    </div>
                    <Link
                        href="/vehicles/operation"
                        className="text-sm font-medium text-blue-300 transition hover:text-blue-200"
                    >
                        Open Vehicle Operations
                    </Link>
                </div>

                <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
                    <div className="rounded-xl border border-slate-700 bg-[#0C1321] p-5">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm text-slate-400">Vehicles in fleet</p>
                                <p className="mt-2 text-3xl font-bold text-white">128</p>
                            </div>
                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-xl text-violet-300">
                                V
                            </div>
                        </div>
                        <div className="mt-6 space-y-4">
                            {operationStatuses.map((status) => (
                                <div key={status.label} className="flex items-center gap-3">
                                    <span className={`h-2.5 w-2.5 rounded-full ${status.color}`} />
                                    <span className="flex-1 text-sm text-slate-300">{status.label}</span>
                                    <span className="text-sm font-semibold text-white">{status.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-700 bg-[#0C1321] p-5">
                        <h3 className="font-semibold text-white">Getting started</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-400">
                            Add vehicle types, makes, models, and required documents in Vehicle
                            Master. Then use Vehicle Operations to manage fleet activity.
                        </p>
                        <Link
                            href="/vehicles/master"
                            className="mt-5 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                        >
                            Set up vehicle master
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default page;