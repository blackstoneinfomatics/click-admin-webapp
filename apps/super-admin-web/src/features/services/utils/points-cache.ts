import type { ServiceMapPoint } from "@click-bike-service/api";
import { SERVICE_POINTS_CACHE_KEY } from "../constants";

export function loadCachedPoints(id: string): ServiceMapPoint[] {
    if (typeof window === "undefined") return [];
    try {
        const raw = localStorage.getItem(SERVICE_POINTS_CACHE_KEY);
        if (!raw) return [];
        const map = JSON.parse(raw) as Record<string, ServiceMapPoint[]>;
        return map[id] ?? [];
    } catch { return []; }
}

export function saveCachedPoints(id: string, points: ServiceMapPoint[]) {
    if (typeof window === "undefined") return;
    try {
        const raw = localStorage.getItem(SERVICE_POINTS_CACHE_KEY);
        const map = raw ? (JSON.parse(raw) as Record<string, ServiceMapPoint[]>) : {};
        map[id] = points;
        localStorage.setItem(SERVICE_POINTS_CACHE_KEY, JSON.stringify(map));
    } catch (e) { console.error(e); }
}

//apps/super-admin-web/src/features/services/utils/points-cache.ts