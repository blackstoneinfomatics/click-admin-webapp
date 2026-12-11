"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Search, Plus, X, ArrowUpDown } from "lucide-react";

import DataTable, {
    type DataTableColumn,
    StatusToggle,
} from "@/components/common/data-table/DataTable";
import ActionMenu from "@/components/shared/action-menu";
import { serviceAreaService, type ServiceAreaRecord } from "@click-bike-service/api";

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE" | "DRAFT";
type SortField = "name" | "code" | "createdAt";

export default function ServicesPage() {
    const [serviceAreas, setServiceAreas] = useState<ServiceAreaRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
    const [countryFilter, setCountryFilter] = useState("");
    const [stateFilter, setStateFilter] = useState("");
    const [cityFilter, setCityFilter] = useState("");

    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [debouncedFilters, setDebouncedFilters] = useState({
        status: "ALL",
        countryCode: "",
        state: "",
        city: "",
    });

    const [sortBy, setSortBy] = useState<SortField>("name");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const pageSize = 10;

    const [togglingId, setTogglingId] = useState<string | null>(null);

    useEffect(() => {
        const h = setTimeout(() => setDebouncedSearch(search), 400);
        return () => clearTimeout(h);
    }, [search]);

    useEffect(() => {
        const h = setTimeout(() => {
            setDebouncedFilters({
                status: statusFilter,
                countryCode: countryFilter,
                state: stateFilter,
                city: cityFilter,
            });
        }, 400);
        return () => clearTimeout(h);
    }, [statusFilter, countryFilter, stateFilter, cityFilter]);

    const fetchServiceAreas = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            const result = await serviceAreaService.list({
                page: currentPage,
                limit: pageSize,
                sortBy,
                sortOrder,
                search: debouncedSearch,
                status: debouncedFilters.status,
                countryCode: debouncedFilters.countryCode,
                state: debouncedFilters.state,
                city: debouncedFilters.city,
            });
            setServiceAreas(result.data?.items ?? []);
            setTotalPages(result.data?.meta?.totalPages ?? 1);
        } catch (err: any) {
            console.error("Fetch failed:", err);
            setError(err.message || "Could not load service areas.");
        } finally {
            setLoading(false);
        }
    }, [currentPage, debouncedSearch, debouncedFilters, sortBy, sortOrder]);

    useEffect(() => { fetchServiceAreas(); }, [fetchServiceAreas]);

    useEffect(() => { setCurrentPage(1); }, [debouncedSearch, debouncedFilters, sortBy, sortOrder]);

    const handleToggleStatus = async (row: ServiceAreaRecord) => {
        const next: "ACTIVE" | "INACTIVE" = row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        setServiceAreas((prev) =>
            prev.map((i) => (i.id === row.id ? { ...i, status: next } : i))
        );
        setTogglingId(row.id);
        try {
            await serviceAreaService.updateStatus(row.id, next);
        } catch (err: any) {
            setServiceAreas((prev) =>
                prev.map((i) => (i.id === row.id ? { ...i, status: row.status } : i))
            );
            setError(err.message || "Could not update status.");
        } finally {
            setTogglingId(null);
        }
    };

    const columns: DataTableColumn<ServiceAreaRecord>[] = [
        {
            key: "code",
            header: "Code",
            render: (row) => (
                <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-xs text-indigo-300">
                    {row.code}
                </span>
            ),
        },
        {
            key: "name",
            header: "Service Area",
            render: (row) => (
                <div>
                    <p className="font-medium text-white">{row.name}</p>
                    <p className="text-xs text-slate-400">{row.city || "—"}, {row.state || "—"}</p>
                </div>
            ),
        },
        {
            key: "country",
            header: "Country",
            render: (row) => (
                <span className="text-slate-300">
                    {row.country || "—"} {row.countryCode ? `(${row.countryCode})` : ""}
                </span>
            ),
        },
        {
            key: "timezone",
            header: "Timezone",
            render: (row) => <span className="text-slate-400">{row.timezone || "—"}</span>,
        },
        {
            key: "is24x7",
            header: "24/7",
            render: (row) => (
                <span className={`text-sm font-medium ${row.is24x7 ? "text-emerald-400" : "text-slate-400"}`}>
                    {row.is24x7 ? "Yes" : "No"}
                </span>
            ),
        },
        {
            key: "status",
            header: "Status",
            align: "right",
            render: (row) => (
                <StatusToggle
                    isActive={row.status === "ACTIVE"}
                    onToggle={() => handleToggleStatus(row)}
                    loading={togglingId === row.id}
                />
            ),
        },
        {
            key: "createdAt",
            header: "Created",
            render: (row) => {
                if (!row.createdAt) return <span className="text-slate-500">—</span>;
                const d = new Date(row.createdAt);
                return <span className="text-slate-400">{d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>;
            },
        },
        {
            key: "actions",
            header: "Actions",
            align: "right",
            render: (row) => (
                <div className="flex items-center justify-end gap-2">
                    <Link
                        href={`/services/${row.id}`}
                        className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                    >
                        View
                    </Link>
                    <Link
                        href={`/services/${row.id}/edit`}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                    >
                        Edit
                    </Link>
                </div>
            ),
        },
    ];

    const hasActiveFilters =
        statusFilter !== "ALL" || countryFilter !== "" || stateFilter !== "" || cityFilter !== "" || search !== "";

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-white">Service Areas</h1>
                    <p className="mt-1 text-sm text-slate-400">Manage service coverage, locations and availability.</p>
                </div>
                <Link
                    href="/services/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                >
                    <Plus className="h-4 w-4" />
                    Create Service Area
                </Link>
            </div>

            {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">{error}</div>
            )}

            <div className="flex w-full flex-col gap-4 rounded-2xl border border-slate-800 bg-[#111B2D] p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-7">
                    <div className="relative w-full lg:col-span-2">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, code, city..."
                            className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortField)} className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-slate-300 outline-none focus:border-indigo-500">
                            <option value="name">Sort: Name</option>
                            <option value="code">Sort: Code</option>
                            <option value="createdAt">Sort: Date</option>
                        </select>
                        <button onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-[#0C1321] text-slate-300 hover:bg-slate-800">
                            <ArrowUpDown className="h-4 w-4" />
                        </button>
                    </div>
                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-slate-300 outline-none focus:border-indigo-500">
                        <option value="ALL">Status: All</option>
                        <option value="ACTIVE">Status: Active</option>
                        <option value="INACTIVE">Status: Inactive</option>
                        <option value="DRAFT">Status: Draft</option>
                    </select>
                    <input type="text" value={countryFilter} onChange={(e) => setCountryFilter(e.target.value.toUpperCase())} placeholder="Country (IN)" maxLength={2} className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500" />
                    <input type="text" value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} placeholder="State" className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500" />
                    <input type="text" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} placeholder="City" className="h-10 w-full rounded-lg border border-slate-700 bg-[#0C1321] px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-500" />
                </div>
                {hasActiveFilters && (
                    <div className="flex justify-end border-t border-slate-700/50 pt-3">
                        <button onClick={() => { setSearch(""); setStatusFilter("ALL"); setCountryFilter(""); setStateFilter(""); setCityFilter(""); }} className="flex items-center gap-1 text-sm font-medium text-slate-400 hover:text-white">
                            <X className="h-4 w-4" /> Clear all filters
                        </button>
                    </div>
                )}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#111B2D] shadow-xl">
                <DataTable
                    data={serviceAreas}
                    columns={columns}
                    rowKey={(r) => r.id}
                    loading={loading}
                    emptyMessage={hasActiveFilters ? "No service areas match your filters." : "No service areas found."}
                    pagination={{ currentPage, totalPages, onPageChange: setCurrentPage }}
                />
            </div>
        </div>
    );
}
//apps/super-admin-web/src/app/(dashboard)/services/page.tsx