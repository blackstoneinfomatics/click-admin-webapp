"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface PageHeaderProps {
    mode: "view" | "edit";
    title: string;
    subtitle: ReactNode;
    serviceId: string;
}

export function PageHeader({ mode, title, subtitle, serviceId }: PageHeaderProps) {
    return (
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
                <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                    <Link href="/services" className="hover:text-white">Service Areas</Link>
                    <span>/</span>
                    <span className="text-slate-200">{mode === "edit" ? "Edit" : "View"}</span>
                </div>
                <h1 className="text-2xl font-bold text-white">{title}</h1>
                <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
                {mode === "view" ? (
                    <>
                        <Link
                            href="/services"
                            className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
                        >
                            Back
                        </Link>
                        <Link
                            href={`/services/${serviceId}/edit`}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500"
                        >
                            Edit
                        </Link>
                    </>
                ) : (
                    <Link
                        href={`/services/${serviceId}`}
                        className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800"
                    >
                        View
                    </Link>
                )}
            </div>
        </div>
    );
}


//apps/super-admin-web/src/features/components/page-header.tsx