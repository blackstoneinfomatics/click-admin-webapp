"use client";

import { useState } from "react";
import Loader from "@/components/shared/loader";

export function DeleteDangerZone({
    serviceName,
    serviceCode,
    deleting,
    onDelete,
}: {
    serviceName: string;
    serviceCode: string;
    deleting: boolean;
    onDelete: () => void;
}) {
    const [showModal, setShowModal] = useState(false);

    return (
        <>
            <section className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-rose-400">Danger Zone</h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Archive this service area. It will no longer appear in the active list.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setShowModal(true)}
                        className="shrink-0 rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
                    >
                        Delete Service Area
                    </button>
                </div>
            </section>

            {showModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#111827] p-6 shadow-2xl">
                        <h3 className="text-lg font-semibold text-white">Delete Service Area?</h3>
                        <p className="mt-1 text-sm text-slate-400">
                            You are about to archive <span className="font-semibold text-white">{serviceName}</span> ({serviceCode}).
                        </p>
                        <ul className="mt-4 space-y-2 rounded-lg border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-slate-300">
                            <li>✕ Hidden from the active service areas list</li>
                            <li>✕ Coverage, hours, and closures no longer visible to riders</li>
                            <li>✕ New bookings for this area blocked</li>
                            <li>✕ Action cannot be undone</li>
                        </ul>
                        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                disabled={deleting}
                                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={onDelete}
                                disabled={deleting}
                                className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
                            >
                                {deleting ? (
                                    <Loader label="Deleting..." size="sm" inline />
                                ) : (
                                    "Yes, Delete Service Area"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

//apps/super-admin-web/src/features/components/delete-danger-zone.tsx