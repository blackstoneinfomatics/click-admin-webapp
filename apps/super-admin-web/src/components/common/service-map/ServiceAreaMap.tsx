"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    MapContainer, Marker, Polygon, Polyline, TileLayer, Tooltip, useMap, useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import type { ServiceMapPoint, ServicePoint } from "@click-bike-service/api";
import type { Dispatch, SetStateAction } from "react";
import Loader from "@/components/shared/loader";
import "leaflet/dist/leaflet.css";

export interface ServiceMapLocation {
    country: string;
    countryCode: string;
    state: string;
    stateCode: string;
    city: string;
}

export interface SelectedMapPlace {
    id: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    countryCode?: string;
    countryName?: string;
    state?: string;
    city?: string;
    street?: string;
}

interface ServiceAreaMapProps {
    servicePoints: ServicePoint[];
    onServicePointsChange: Dispatch<SetStateAction<ServicePoint[]>>;
    activeServicePointId: string | null;
    onActiveServicePointChange: (id: string | null) => void;
    location: ServiceMapLocation;
    onPlaceSelect: (place: SelectedMapPlace) => void;
    readOnly?: boolean;
}

type DrawMode = "DRAW" | "SELECT";

interface PhotonFeature {
    type: "Feature";
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: {
        osm_id?: number;
        name?: string;
        street?: string;
        district?: string;
        city?: string;
        county?: string;
        state?: string;
        country?: string;
        countrycode?: string;
        postcode?: string;
    };
}
interface PhotonResponse { features: PhotonFeature[]; }

// ── Icons ──────────────────────────────────────────────────────────
function createVertexIcon(color: string, size: number, border: string, cursor = "grab") {
    return L.divIcon({
        className: "",
        html: `<div style="width:${size}px;height:${size}px;background:${color};border:${border} solid white;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.4);cursor:${cursor};"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
    });
}
const activeVertexIcon = createVertexIcon("#f97316", 18, "3px", "grab");
const inactiveVertexIcon = createVertexIcon("#94a3b8", 12, "2px", "pointer");
const draftVertexIcon = createVertexIcon("#3b82f6", 14, "3px", "default");

// ── Helpers ────────────────────────────────────────────────────────
function getPlaceName(p: PhotonFeature["properties"]): string {
    return p.name || p.city || p.district || p.state || p.country || "Selected place";
}
function getPlaceAddress(p: PhotonFeature["properties"]): string {
    return [p.name, p.street, p.district, p.city, p.state, p.country, p.postcode]
        .filter(Boolean)
        .filter((v, i, a) => a.indexOf(v) === i)
        .join(", ");
}
function toSelectedMapPlace(f: PhotonFeature): SelectedMapPlace {
    const [lng, lat] = f.geometry.coordinates;
    const p = f.properties;
    return {
        id: String(p.osm_id ?? crypto.randomUUID()),
        name: getPlaceName(p),
        address: getPlaceAddress(p),
        lat, lng,
        countryCode: p.countrycode?.toUpperCase(),
        countryName: p.country,
        state: p.state,
        city: p.city,
        street: p.street,
    };
}

// ── Map sub-components ─────────────────────────────────────────────
function AutoMapLocation({ location }: { location: ServiceMapLocation }) {
    const map = useMap();
    const city = location.city.trim();
    const state = location.state.trim();
    const country = location.country.trim();

    useEffect(() => {
        if (!city && !state && !country) return;
        const query = [city, state, country].filter(Boolean).join(", ");
        const controller = new AbortController();
        const timeout = window.setTimeout(async () => {
            try {
                const url = "https://photon.komoot.io/api/?" + new URLSearchParams({ q: query, limit: "5" }).toString();
                const res = await fetch(url, { signal: controller.signal });
                if (!res.ok) return;
                const data = (await res.json()) as PhotonResponse;
                const features = data.features ?? [];
                if (!features.length) return;
                const coords = features[0].geometry.coordinates;
                if (!coords) return;
                const [lng, lat] = coords;
                if (Number.isFinite(lat) && Number.isFinite(lng)) map.setView([lat, lng], 13);
            } catch (err) {
                if (err instanceof Error && err.name !== "AbortError") console.error(err);
            }
        }, 700);
        return () => { window.clearTimeout(timeout); controller.abort(); };
    }, [map, city, state, country]);

    return null;
}

function DrawClickHandler({ enabled, onAddVertex }: { enabled: boolean; onAddVertex: (lat: number, lng: number) => void; }) {
    useMapEvents({
        click(event) {
            if (!enabled) return;
            onAddVertex(event.latlng.lat, event.latlng.lng);
        },
    });
    return null;
}

function FitPoints({ servicePoints, draft }: { servicePoints: ServicePoint[]; draft: ServiceMapPoint[] }) {
    const map = useMap();
    useEffect(() => {
        const all = [...servicePoints.flatMap((sp) => sp.polygon), ...draft];
        if (!all.length) return;
        const bounds = L.latLngBounds(all.map((p) => [p.lat, p.lng]));
        if (bounds.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }, [map, servicePoints, draft]);
    return null;
}

function PlaceSearch({ onPlaceSelect, hidden }: { onPlaceSelect: (p: SelectedMapPlace) => void; hidden: boolean }) {
    const map = useMap();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<PhotonFeature[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (hidden) return;
        const searchText = query.trim();
        if (searchText.length < 3) { setResults([]); return; }
        const controller = new AbortController();
        const timeout = window.setTimeout(async () => {
            try {
                setLoading(true);
                const url = "https://photon.komoot.io/api/?" + new URLSearchParams({ q: searchText, limit: "6" }).toString();
                const res = await fetch(url, { signal: controller.signal });
                if (res.ok) {
                    const data = (await res.json()) as PhotonResponse;
                    setResults(data.features ?? []);
                }
            } catch { /* ignore */ } finally { setLoading(false); }
        }, 400);
        return () => { window.clearTimeout(timeout); controller.abort(); };
    }, [query, hidden]);

    const selectPlace = useCallback((f: PhotonFeature) => {
        const place = toSelectedMapPlace(f);
        onPlaceSelect(place);
        map.setView([place.lat, place.lng], 16);
        setQuery(place.name);
        setResults([]);
    }, [map, onPlaceSelect]);

    if (hidden) return null;

    return (
        <div style={{ position: "absolute", top: 12, left: 12, zIndex: 1000, width: "min(360px, calc(100% - 24px))" }}>
            <div style={{ display: "flex", background: "#fff", borderRadius: 10, boxShadow: "0 2px 12px rgba(0,0,0,.2)" }}>
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search city, area or street..."
                    style={{ width: "100%", border: 0, outline: "none", padding: "12px 14px", fontSize: 14, color: "#111827", borderRadius: 10 }}
                />
                {loading && (
                    <div style={{ padding: 8 }}>
                        <Loader label="Searching..." size="sm" inline />
                    </div>
                )}
            </div>
            {results.length > 0 && (
                <div style={{ marginTop: 6, background: "#fff", borderRadius: 10, boxShadow: "0 2px 12px rgba(0,0,0,.2)" }}>
                    {results.map((f, i) => {
                        const place = toSelectedMapPlace(f);
                        return (
                            <button key={`${place.id}-${i}`} type="button" onClick={() => selectPlace(f)}
                                style={{ display: "block", width: "100%", textAlign: "left", border: 0, borderBottom: "1px solid #e5e7eb", background: "#fff", padding: "10px 12px", cursor: "pointer" }}>
                                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{place.name}</div>
                                <div style={{ marginTop: 3, fontSize: 11, color: "#6b7280" }}>{place.address}</div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ── One vertex marker ──────────────────────────────────────────────
function VertexMarker({
    vertex,
    index,
    isActive,
    isReadOnly,
    onDragEnd,
}: {
    vertex: ServiceMapPoint;
    index: number;
    isActive: boolean;
    isReadOnly: boolean;
    onDragEnd: (vertexId: string, lat: number, lng: number) => void;
}) {
    return (
        <Marker
            position={[vertex.lat, vertex.lng]}
            icon={isActive ? activeVertexIcon : inactiveVertexIcon}
            draggable={!isReadOnly && isActive}
            eventHandlers={{
                dragstart: () => console.log("[vertex] dragstart", vertex.id, isActive),
                drag: () => console.log("[vertex] dragging", vertex.id),
                dragend: (event) => {
                    const m = event.target as L.Marker;
                    const p = m.getLatLng();
                    console.log("[vertex] dragend", vertex.id, p.lat, p.lng);
                    onDragEnd(vertex.id, p.lat, p.lng);
                },
            }}
        >
            <Tooltip>{isActive ? `Drag vertex ${index + 1}` : `Vertex ${index + 1}`}</Tooltip>
        </Marker>
    );
}

// ── Main component ─────────────────────────────────────────────────
export default function ServiceAreaMap({
    servicePoints,
    onServicePointsChange,
    activeServicePointId,
    onActiveServicePointChange,
    location,
    onPlaceSelect,
    readOnly = false,
}: ServiceAreaMapProps) {
    const [mode, setMode] = useState<DrawMode>("SELECT");
    const [draftPolygon, setDraftPolygon] = useState<ServiceMapPoint[]>([]);

    const fullReadOnly = readOnly;

    const startDrawing = () => {
        if (fullReadOnly) return;
        setDraftPolygon([]);
        onActiveServicePointChange(null);
        setMode("DRAW");
    };

    const cancelDrawing = () => { setDraftPolygon([]); setMode("SELECT"); };
    const addDraftVertex = (lat: number, lng: number) => {
        setDraftPolygon((prev) => [...prev, { id: crypto.randomUUID(), lat, lng }]);
    };
    const undoDraftVertex = () => setDraftPolygon((prev) => prev.slice(0, -1));
    const clearDraft = () => setDraftPolygon([]);

    const finishDrawing = () => {
        if (draftPolygon.length < 3) return;
        const name = window.prompt("Name this service point (coverage zone):", `Service Point ${servicePoints.length + 1}`);
        const trimmed = (name ?? "").trim();
        if (!trimmed) return;
        const newSp: ServicePoint = { id: crypto.randomUUID(), name: trimmed, polygon: draftPolygon };
        onServicePointsChange((prev) => [...prev, newSp]);
        onActiveServicePointChange(newSp.id);
        setDraftPolygon([]);
        setMode("SELECT");
    };

    // Drag end → write into the correct service point, functionally.
    const handleVertexDragEnd = useCallback(
        (servicePointId: string, vertexId: string, lat: number, lng: number) => {
            if (fullReadOnly) return;
            console.log("[map] handleVertexDragEnd", { servicePointId, vertexId, lat, lng });
            onServicePointsChange((prev) => {
                const next = prev.map((sp) => {
                    if (sp.id !== servicePointId) return sp;
                    return {
                        ...sp,
                        polygon: sp.polygon.map((v) => (v.id === vertexId ? { ...v, lat, lng } : v)),
                    };
                });
                console.log("[map] updated servicePoints", next);
                return next;
            });
        },
        [fullReadOnly, onServicePointsChange]
    );

    return (
        <>
            <style>{`
                .leaflet-pane,.leaflet-top,.leaflet-bottom,.leaflet-control{z-index:10!important;}
                .leaflet-container{z-index:1!important;}
            `}</style>
            <div style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", background: "#fff", position: "relative", zIndex: 0 }}>
                {!fullReadOnly && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: 12, borderBottom: "1px solid #e5e7eb", background: "#fff" }}>
                        {mode === "SELECT" ? (
                            <button type="button" onClick={startDrawing}
                                style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #10b981", background: "#ecfdf5", color: "#047857", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                                + Draw Service Point (Polygon)
                            </button>
                        ) : (
                            <>
                                <button type="button" onClick={finishDrawing} disabled={draftPolygon.length < 3}
                                    style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #10b981", background: draftPolygon.length >= 3 ? "#10b981" : "#d1d5db", color: "#fff", fontSize: 13, fontWeight: 600 }}>
                                    Finish ({draftPolygon.length} vertices)
                                </button>
                                <button type="button" onClick={undoDraftVertex} disabled={draftPolygon.length === 0}
                                    style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 13 }}>
                                    Undo
                                </button>
                                <button type="button" onClick={clearDraft} disabled={draftPolygon.length === 0}
                                    style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #fecaca", background: "#fff", color: "#dc2626", fontSize: 13 }}>
                                    Clear Draft
                                </button>
                                <button type="button" onClick={cancelDrawing}
                                    style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 13 }}>
                                    Cancel
                                </button>
                            </>
                        )}
                    </div>
                )}

                <div style={{ width: "100%", height: 520, position: "relative" }}>
                    <MapContainer center={[10.7905, 78.7047]} zoom={6} scrollWheelZoom style={{ width: "100%", height: "100%" }}>
                        <TileLayer attribution='&copy; OSM' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <AutoMapLocation location={location} />
                        <PlaceSearch onPlaceSelect={onPlaceSelect} hidden={fullReadOnly} />
                        <DrawClickHandler enabled={!fullReadOnly && mode === "DRAW"} onAddVertex={addDraftVertex} />
                        <FitPoints servicePoints={servicePoints} draft={draftPolygon} />

                        {servicePoints.map((sp) => {
                            const isActive = sp.id === activeServicePointId;
                            return (
                                <div key={sp.id}>
                                    {/* Invisible polygon layer just for click-to-activate and drawing fill */}
                                    {sp.polygon.length >= 3 && (
                                        <Polygon
                                            positions={sp.polygon.map((p) => [p.lat, p.lng] as [number, number])}
                                            pathOptions={{
                                                color: isActive ? "#f97316" : "#3b82f6",
                                                weight: isActive ? 3 : 2,
                                                fillColor: isActive ? "#fb923c" : "#93c5fd",
                                                fillOpacity: isActive ? 0.35 : 0.2,
                                            }}
                                            eventHandlers={{ click: () => onActiveServicePointChange(sp.id) }}
                                        >
                                            <Tooltip permanent direction="center" opacity={0.9}>{sp.name}</Tooltip>
                                        </Polygon>
                                    )}

                                    {/* Vertices — each rendered with unique key that changes after drag */}
                                    {sp.polygon.map((v, vi) => (
                                        <VertexMarker
                                            key={`${v.id}-${v.lat.toFixed(6)}-${v.lng.toFixed(6)}`}
                                            vertex={v}
                                            index={vi}
                                            isActive={isActive}
                                            isReadOnly={fullReadOnly}
                                            onDragEnd={(vid, lat, lng) => handleVertexDragEnd(sp.id, vid, lat, lng)}
                                        />
                                    ))}
                                </div>
                            );
                        })}

                        {/* Draft */}
                        {draftPolygon.length > 0 && (
                            <>
                                {draftPolygon.map((v, i) => (
                                    <Marker key={v.id} position={[v.lat, v.lng]} icon={draftVertexIcon}>
                                        <Tooltip>Vertex {i + 1}</Tooltip>
                                    </Marker>
                                ))}
                                {draftPolygon.length >= 2 && (
                                    <Polyline positions={draftPolygon.map((p) => [p.lat, p.lng] as [number, number])} pathOptions={{ color: "#3b82f6", weight: 2, dashArray: "5 5" }} />
                                )}
                                {draftPolygon.length >= 3 && (
                                    <Polygon positions={draftPolygon.map((p) => [p.lat, p.lng] as [number, number])} pathOptions={{ color: "#3b82f6", weight: 1, fillColor: "#93c5fd", fillOpacity: 0.15 }} />
                                )}
                            </>
                        )}
                    </MapContainer>
                </div>

                {!fullReadOnly && (
                    <div style={{ padding: 12, borderTop: "1px solid #e5e7eb", background: "#f9fafb", fontSize: 12, color: "#6b7280" }}>
                        {mode === "DRAW"
                            ? `Click the map to add vertices. Once you have 3+ vertices, click "Finish" and name the zone.`
                            : activeServicePointId
                                ? "Drag the orange vertex markers to reshape the selected polygon."
                                : "Click a polygon to select it, then drag its vertices."}
                    </div>
                )}
            </div>
        </>
    );
}