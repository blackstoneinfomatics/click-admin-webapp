/** Convert ISO or datetime-local → API format "YYYY-MM-DDTHH:mm:ss" */
export function toApiDateTime(iso: string): string {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/** Convert API string → value for <input type="datetime-local"> ("YYYY-MM-DDTHH:mm") */
export function toInputDateTime(api: string): string {
    if (!api) return "";
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(api)) return api;
    const d = new Date(api);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Human-friendly: "09 Dec 2026, 00:00" */
export function formatClosureDateTime(api: string): string {
    if (!api) return "—";
    const d = new Date(api);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
}