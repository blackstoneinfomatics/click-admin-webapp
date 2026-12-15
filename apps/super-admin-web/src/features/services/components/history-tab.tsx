"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
    serviceAreaService,
    type BoundaryHistoryVersion,
    type BoundaryHistoryVersionDetail,
    type ServicePoint,
} from "@click-bike-service/api";

import Loader from "@/components/shared/loader";
import { formatDate } from "../utils/format";
import { parseServicePointsFromBoundary } from "../utils/boundary";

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

function getHttpStatus(e: any): number | undefined {
    return e?.status ?? e?.statusCode ?? e?.response?.status;
}

const PAGE_SIZE = 10;

export function HistoryTab({ serviceId }: { serviceId: string }) {
    const [versions, setVersions] = useState<BoundaryHistoryVersion[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [openVersion, setOpenVersion] = useState<number | null>(null);
    const [detail, setDetail] = useState<BoundaryHistoryVersionDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState("");

    const fetchHistory = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const res = await serviceAreaService.getBoundaryHistory(serviceId, {
                page,
                limit: PAGE_SIZE,
            });
            setVersions(res.data.items ?? []);
            setTotalPages(res.data.meta?.totalPages ?? 1);
        } catch (e: any) {
            console.error("History fetch failed:", e);
            const status = getHttpStatus(e);
            if (status === 429) {
                setError("Too many requests. Please wait a minute and try again.");
            } else {
                setError(e.message || "Could not load boundary history.");
            }
            setVersions([]);
        } finally {
            setLoading(false);
        }
    }, [serviceId, page]);

    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    const openDetail = async (version: number) => {
        setOpenVersion(version);
        setDetail(null);
        setDetailError("");
        setDetailLoading(true);
        try {
            const res = await serviceAreaService.getBoundaryVersion(serviceId, version);
            setDetail(res.data);
        } catch (e: any) {
            console.error("Version fetch failed:", e);
            const status = getHttpStatus(e);
            if (status === 429) {
                setDetailError("Too many requests. Please wait a minute and try again.");
            } else {
                setDetailError(e.message || "Could not load this version.");
            }
        } finally {
            setDetailLoading(false);
        }
    };

    const closeDetail = () => {
        setOpenVersion(null);
        setDetail(null);
        setDetailError("");
    };

    return (
        <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
            <div>
                <h2 className="text-lg font-semibold text-white">Boundary History</h2>
                <p className="mt-1 text-sm text-slate-400">
                    Immutable record of every saved boundary change. Read-only — for audit and proof.
                </p>
            </div>

            {error && (
                <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                    {error}
                </div>
            )}

            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-900/80">
                        <tr className="text-xs uppercase text-slate-500">
                            <th className="px-4 py-3">Version</th>
                            <th className="px-4 py-3">Reason</th>
                            <th className="px-4 py-3">Changed By</th>
                            <th className="px-4 py-3">When</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-slate-400">
                                    <div className="flex justify-center">
                                        <Loader label="Loading history..." size="sm" inline />
                                    </div>
                                </td>
                            </tr>
                        ) : versions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                                    No boundary changes recorded yet.
                                </td>
                            </tr>
                        ) : (
                            versions.map((v) => (
                                <tr key={v.version} className="hover:bg-slate-800/40">
                                    <td className="px-4 py-3">
                                        <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-xs text-indigo-300">
                                            v{v.version}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-200">
                                        <span className="line-clamp-2 max-w-md">{v.changeReason || "—"}</span>
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {v.changedByName || v.changedBy || "—"}
                                    </td>
                                    <td className="px-4 py-3 text-slate-400">
                                        {formatDate(v.createdAt)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() => openDetail(v.version)}
                                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                        Page {page} of {totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Read-only version modal — no edit/save/delete controls */}
            {openVersion !== null && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
                            <div>
                                <h3 className="text-lg font-semibold text-white">
                                    Boundary version v{openVersion}
                                </h3>
                                {detail && (
                                    <p className="mt-1 text-xs text-slate-400">
                                        {formatDate(detail.createdAt)} · {detail.changedByName || detail.changedBy || "—"}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={closeDetail}
                                className="rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
                            >
                                Close
                            </button>
                        </div>

                        <div className="max-h-[70vh] overflow-y-auto p-5">
                            {detailLoading ? (
                                <div className="flex h-40 items-center justify-center">
                                    <Loader label="Loading version..." />
                                </div>
                            ) : detailError ? (
                                <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
                                    {detailError}
                                </div>
                            ) : detail ? (
                                <div className="space-y-4">
                                    <div className="rounded-lg border border-slate-800 bg-[#0C1321] p-4">
                                        <p className="text-xs uppercase text-slate-500">Change Reason</p>
                                        <p className="mt-1 text-sm text-slate-200">{detail.changeReason || "—"}</p>
                                    </div>

                                    <VersionMap detail={detail} />
                                    <VersionPointsTable detail={detail} />
                                </div>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

function VersionMap({ detail }: { detail: BoundaryHistoryVersionDetail }) {
    const servicePoints = parseServicePointsFromBoundary(detail.boundary);
    const totalVertices = servicePoints.reduce((s, sp) => s + sp.polygon.length, 0);

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-slate-800">
                <ServiceAreaMap
                    servicePoints={servicePoints}
                    onServicePointsChange={() => { }}
                    activeServicePointId={null}
                    onActiveServicePointChange={() => { }}
                    onPlaceSelect={() => { }}
                    location={{
                        country: "",
                        countryCode: "",
                        state: "",
                        stateCode: "",
                        city: "",
                    }}
                    readOnly
                />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Service Points" value={servicePoints.length} tone="indigo" />
                <Stat label="Polygons" value={servicePoints.length} tone="emerald" />
                <Stat label="Total Vertices" value={totalVertices} tone="white" />
            </div>
        </>
    );
}

function VersionPointsTable({ detail }: { detail: BoundaryHistoryVersionDetail }) {
    const servicePoints: ServicePoint[] = parseServicePointsFromBoundary(detail.boundary);

    if (servicePoints.length === 0) {
        return (
            <p className="rounded-lg border border-slate-800 bg-[#0C1321] p-4 text-sm text-slate-400">
                No service points recorded in this version.
            </p>
        );
    }

    return (
        <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/80">
                    <tr className="text-xs uppercase text-slate-500">
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Vertices</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                    {servicePoints.map((sp, i) => (
                        <tr key={sp.id}>
                            <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                            <td className="px-4 py-3 text-slate-200">
                                {sp.name?.trim() || <span className="text-rose-300">Unnamed</span>}
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-400">{sp.polygon.length}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function Stat({
    label,
    value,
    tone,
}: {
    label: string;
    value: number;
    tone: "indigo" | "emerald" | "white";
}) {
    const toneClass =
        tone === "indigo" ? "text-indigo-400" :
            tone === "emerald" ? "text-emerald-400" :
                "text-white";
    return (
        <div className="rounded-lg bg-[#0C1321] p-4">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`mt-1 text-xl font-semibold ${toneClass}`}>{value}</p>
        </div>
    );
}