"use client";

export function StatusBadge({ status }: { status: string }) {
    const isActive = status === "ACTIVE";
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${isActive
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                : "border-slate-500/30 bg-slate-500/10 text-slate-400"
                }`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-400" : "bg-slate-400"}`} />
            {status}
        </span>
    );
}
//apps/super-admin-web/src/features/components/status-badge.tsx