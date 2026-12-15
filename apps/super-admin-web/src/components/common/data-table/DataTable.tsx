"use client";

import type { ReactNode } from "react";
import Loader from "@/components/shared/loader";

export interface DataTableColumn<T> {
    key: string;
    header: string;
    width?: string;
    align?: "left" | "center" | "right";
    headerClassName?: string;
    cellClassName?: string;
    render: (row: T) => ReactNode;
}

interface DataTablePagination {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    showWhenSinglePage?: boolean;
}

interface DataTableProps<T> {
    data: T[];
    columns: DataTableColumn<T>[];
    rowKey: (row: T) => string;
    loading?: boolean;
    emptyMessage?: string;
    pagination?: DataTablePagination;
    fixedLayout?: boolean;
    tableClassName?: string;
    rowClassName?: (row: T) => string;
}

/* ---------------------------------------------------------------------
   StatusToggle — reusable inline switch
   Parent provides `isActive`, `onToggle`, and optional `disabled` /
   `loading` to hit your PATCH /service-areas/:id/status endpoint.
--------------------------------------------------------------------- */
export function StatusToggle({
    isActive,
    onToggle,
    disabled = false,
    loading = false,
}: {
    isActive: boolean;
    onToggle: () => void;
    disabled?: boolean;
    loading?: boolean;
}) {
    return (
        <div className="flex items-center justify-end gap-2">
            {loading ? (
                <Loader label="Updating" size="xs" inline />
            ) : (
                <button
                    type="button"
                    role="switch"
                    aria-checked={isActive}
                    aria-label="Toggle status"
                    onClick={onToggle}
                    disabled={disabled}
                    className={`relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${isActive ? "bg-linear-to-br from-violet-500 to-blue-500" : "bg-slate-600"
                        }`}
                >
                    <span
                        className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${isActive ? "left-6" : "left-1"
                            }`}
                    />
                </button>
            )}
        </div>
    );
}

export default function DataTable<T>({
    data,
    columns,
    rowKey,
    loading = false,
    emptyMessage = "No records found",
    pagination,
    fixedLayout = false,
    tableClassName = "",
    rowClassName,
}: DataTableProps<T>) {
    return (
        <div className="w-full overflow-hidden rounded-xl border border-slate-800 bg-[#0C1321]">
            <style>{`
                .hide-scrollbar::-webkit-scrollbar {
                    display: none !important;
                    width: 0 !important;
                    height: 0 !important;
                    background: transparent !important;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none !important;
                    scrollbar-width: none !important;
                }
            `}</style>

            <div
                className="w-full overflow-x-auto pb-4 -mb-4 hide-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                <table
                    className={`w-full ${
                        fixedLayout
                            ? "min-w-[900px] table-fixed whitespace-normal"
                            : "min-w-max whitespace-nowrap"
                    } border-collapse text-left text-sm ${tableClassName}`}
                >
                    <thead className="bg-slate-900/80">
                        <tr>
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    style={{ width: column.width }}
                                    className={`px-5 py-4 font-medium text-slate-400 ${column.align === "center"
                                        ? "text-center"
                                        : column.align === "right"
                                            ? "text-right"
                                            : "text-left"
                                        } ${column.headerClassName ?? ""}`}
                                >
                                    {column.header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-800">
                        {loading ? (
                            <tr>
                                <td colSpan={columns.length} className="px-5 py-12 text-slate-400">
                                    <div className="flex justify-center">
                                        <Loader label="Loading..." size="sm" inline />
                                    </div>
                                </td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td colSpan={columns.length} className="px-5 py-12 text-center text-slate-500">
                                    {emptyMessage}
                                </td>
                            </tr>
                        ) : (
                            data.map((row) => (
                                <tr
                                    key={rowKey(row)}
                                    className={`transition-colors hover:bg-slate-800/40 ${rowClassName?.(row) ?? ""}`}
                                >
                                    {columns.map((column) => (
                                        <td
                                            key={column.key}
                                            className={`px-5 py-4 text-slate-300 ${column.align === "center"
                                                ? "text-center"
                                                : column.align === "right"
                                                    ? "text-right"
                                                    : "text-left"
                                                } ${column.cellClassName ?? ""}`}
                                        >
                                            {column.render(row)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {pagination &&
                (pagination.totalPages > 1 || pagination.showWhenSinglePage) && (
                <div className="flex items-center justify-between border-t border-slate-800 px-5 py-4">
                    <p className="text-sm text-slate-500">
                        Page {pagination.currentPage} of {pagination.totalPages}
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={pagination.currentPage <= 1}
                            onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
                            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>
                        <button
                            type="button"
                            disabled={pagination.currentPage >= pagination.totalPages}
                            onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
                            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
                )}
        </div>
    );
}

//apps/super-admin-web/src/components/common/data-table/Datatable.tsx