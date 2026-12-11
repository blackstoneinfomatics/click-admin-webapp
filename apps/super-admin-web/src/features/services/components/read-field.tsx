"use client";

export function ReadField({ label, value }: { label: string; value: string }) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
            <p className="break-words text-sm font-medium text-slate-100">{value || "—"}</p>
        </div>
    );
}

//apps/super-admin-web/src/features/components/read-field.tsx