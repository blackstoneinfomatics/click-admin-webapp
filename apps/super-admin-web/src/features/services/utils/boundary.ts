import type { ServiceMapPoint, ServicePoint } from "@click-bike-service/api";

/**
 * ONE PLACE that touches the wire format.
 * Change here if the backend contract differs.
 */
export function buildBoundaryPayload(servicePoints: ServicePoint[]) {
    const valid = servicePoints.filter(
        (sp) => sp.polygon.length >= 3 && sp.name.trim().length > 0
    );

    const coordinates: [number, number][][][] = valid.map((sp) => {
        const ring: [number, number][] = sp.polygon.map((p) => [p.lng, p.lat]);
        const first = sp.polygon[0];
        ring.push([first.lng, first.lat]); // close ring
        return [ring];
    });

    const servicePointRefs = valid.map((sp, index) => ({
        id: sp.id,
        name: sp.name.trim(),
        polygonIndex: index,
    }));

    return {
        type: "MultiPolygon" as const,
        coordinates,
        servicePoints: servicePointRefs,
    };
}
// Append to boundary.ts

/**
 * Debug helper: verify a servicePoints array survives the
 * buildBoundaryPayload → parseServicePointsFromBoundary round-trip.
 * Logs any coordinate that changed. Returns true if identical.
 */
export function verifyRoundTrip(servicePoints: ServicePoint[]): boolean {
    const payload = buildBoundaryPayload(servicePoints);
    const parsed = parseServicePointsFromBoundary({
        type: payload.type,
        coordinates: payload.coordinates,
        servicePoints: payload.servicePoints,
    });

    if (parsed.length !== servicePoints.length) {
        console.warn("[round-trip] count mismatch", { in: servicePoints.length, out: parsed.length });
        return false;
    }

    let ok = true;
    for (let i = 0; i < servicePoints.length; i++) {
        const a = servicePoints[i].polygon;
        const b = parsed[i].polygon;
        if (a.length !== b.length) {
            console.warn(`[round-trip] sp[${i}] vertex count mismatch`, { in: a.length, out: b.length });
            ok = false;
            continue;
        }
        for (let j = 0; j < a.length; j++) {
            if (Math.abs(a[j].lat - b[j].lat) > 1e-9 || Math.abs(a[j].lng - b[j].lng) > 1e-9) {
                console.warn(`[round-trip] sp[${i}].polygon[${j}] differs`, {
                    in: [a[j].lat, a[j].lng],
                    out: [b[j].lat, b[j].lng],
                });
                ok = false;
            }
        }
    }
    if (ok) console.log("[round-trip] ✅ all coordinates match");
    return ok;
}
/**
 * Parse the boundary from the API into a ServicePoint[].
 * Handles MultiPolygon + optional names in `boundary.servicePoints`.
 */
export function parseServicePointsFromBoundary(boundary?: any): ServicePoint[] {
    if (!boundary) return [];
    let parsed: any = boundary;
    if (typeof boundary === "string") {
        try { parsed = JSON.parse(boundary); } catch { return []; }
    }
    if (!parsed || !parsed.type) return [];

    let rings: [number, number][][] = [];

    if (parsed.type === "Polygon") {
        const ring = parsed.coordinates?.[0] ?? [];
        rings = [ring];
    } else if (parsed.type === "MultiPolygon") {
        rings = (parsed.coordinates ?? []).map((poly: any) => poly?.[0] ?? []);
    }

    const namesByIndex = new Map<number, { id?: string; name?: string }>();
    const refs = parsed.servicePoints;
    if (Array.isArray(refs)) {
        for (const ref of refs) {
            if (typeof ref?.polygonIndex === "number") {
                namesByIndex.set(ref.polygonIndex, {
                    id: ref.id,
                    name: ref.name,
                });
            }
        }
    }

    return rings.map((ring, index) => {
        // strip the closing duplicate vertex
        const isClosed =
            ring.length > 1 &&
            ring[0][0] === ring[ring.length - 1][0] &&
            ring[0][1] === ring[ring.length - 1][1];
        const openRing = isClosed ? ring.slice(0, -1) : ring;

        const polygon: ServiceMapPoint[] = openRing.map(([lng, lat], i) => ({
            id: `p-${index}-${i}`,
            lat,
            lng,
        }));

        const meta = namesByIndex.get(index);
        return {
            id: meta?.id ?? `sp-${index}-${Math.random().toString(36).slice(2, 8)}`,
            name: meta?.name ?? `Service Point ${index + 1}`,
            polygon,
        };
    });
}

/**
 * Validate that every service point has a name and ≥3 vertices.
 */
export interface ServicePointIssue {
    servicePointId: string;
    label: string;
    reason: "UNNAMED" | "TOO_FEW_VERTICES" | "INVALID";
}

export function validateServicePoints(servicePoints: ServicePoint[]): {
    valid: boolean;
    issues: ServicePointIssue[];
} {
    const issues: ServicePointIssue[] = [];

    if (servicePoints.length === 0) {
        return {
            valid: false,
            issues: [{ servicePointId: "", label: "At least one service point", reason: "INVALID" }],
        };
    }

    for (const sp of servicePoints) {
        const label = sp.name?.trim() || `Service Point (${sp.id.slice(0, 6)})`;
        if (!sp.name || !sp.name.trim()) {
            issues.push({ servicePointId: sp.id, label, reason: "UNNAMED" });
        }
        if (!sp.polygon || sp.polygon.length < 3) {
            issues.push({ servicePointId: sp.id, label, reason: "TOO_FEW_VERTICES" });
        }
    }

    return { valid: issues.length === 0, issues };
}


//apps/super-admin-web/src/features/services/utils/boundary.ts