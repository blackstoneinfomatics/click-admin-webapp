// src/features/services/utils/boundary.ts
import type { ServiceMapPoint } from "@click-bike-service/api";

export function getBoundaryPolygons(boundary?: any): ServiceMapPoint[][] {
    if (!boundary) return [];
    let parsed: any = boundary;
    if (typeof boundary === "string") {
        try { parsed = JSON.parse(boundary); } catch { return []; }
    }
    if (!parsed || !parsed.type) return [];

    if (parsed.type === "Polygon") {
        const ring = (parsed.coordinates as [number, number][][])[0] ?? [];
        const isClosed =
            ring.length > 1 &&
            ring[0][0] === ring[ring.length - 1][0] &&
            ring[0][1] === ring[ring.length - 1][1];
        const openRing = isClosed ? ring.slice(0, -1) : ring;
        return [openRing.map(([lng, lat], i) => ({ id: `p-${i}`, lat, lng }))];
    }

    if (parsed.type === "MultiPolygon") {
        const multi = parsed.coordinates as [number, number][][][];
        return multi.map((poly, pi) => {
            const ring = poly[0] ?? [];
            const isClosed =
                ring.length > 1 &&
                ring[0][0] === ring[ring.length - 1][0] &&
                ring[0][1] === ring[ring.length - 1][1];
            const openRing = isClosed ? ring.slice(0, -1) : ring;
            return openRing.map(([lng, lat], i) => ({ id: `p-${pi}-${i}`, lat, lng }));
        });
    }
    return [];
}

export function getEmbeddedServicePoints(boundary?: any): ServiceMapPoint[] {
    if (!boundary) return [];
    let parsed: any = boundary;
    if (typeof boundary === "string") {
        try { parsed = JSON.parse(boundary); } catch { return []; }
    }
    if (parsed && Array.isArray(parsed.servicePoints)) {
        return parsed.servicePoints as ServiceMapPoint[];
    }
    return [];
}

export function createMultiPolygonBoundary(
    polygons: ServiceMapPoint[][]
): { type: "MultiPolygon"; coordinates: [number, number][][][] } | null {
    const validRings = polygons
        .filter((poly) => poly.length >= 3)
        .map((poly) => {
            const coords: [number, number][] = poly.map((p) => [p.lng, p.lat]);
            const first = coords[0];
            coords.push([first[0], first[1]]);
            return coords;
        });
    if (validRings.length === 0) return null;
    return {
        type: "MultiPolygon",
        coordinates: validRings.map((ring) => [ring]),
    };
}