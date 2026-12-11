
"use client";

import { useEffect, useMemo } from "react";
import {
    MapContainer,
    Marker,
    Polygon,
    TileLayer,
    useMap,
} from "react-leaflet";
import L from "leaflet";
import type {
    LatLngBoundsExpression,
    LatLngExpression,
} from "leaflet";

import "leaflet/dist/leaflet.css";
import { ServiceMapPoint, ServiceAreaBoundary } from "@/app/services/_types/service.types";



interface ServiceDetailsMapProps {
    points?: ServiceMapPoint[];
    boundary?: ServiceAreaBoundary | null;
    servicePoints?: ServiceMapPoint[];
}

const DEFAULT_CENTER: LatLngExpression = [10.7905, 78.7047];

function createMarkerIcon() {
    return L.divIcon({
        className: "service-details-marker",
        html: `
      <div style="
        width: 18px;
        height: 18px;
        background: #2563eb;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.35);
      "></div>
    `,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
    });
}

function getOuterBoundary(
    boundary?: ServiceAreaBoundary | null,
): [number, number][] {
    if (!boundary) return [];

    let outerRing: [number, number][] = [];

    if (boundary.type === "Polygon") {
        outerRing = boundary.coordinates[0] ?? [];
    } else if (boundary.type === "MultiPolygon") {
        outerRing = boundary.coordinates[0]?.[0] ?? [];
    }

    // GeoJSON coordinates are [longitude, latitude].
    // Leaflet coordinates are [latitude, longitude].
    return outerRing.map(
        ([lng, lat]): [number, number] => [lat, lng],
    );
}

function MapFitBounds({
    positions,
}: {
    positions: LatLngExpression[];
}) {
    const map = useMap();

    useEffect(() => {
        if (positions.length === 0) return;

        if (positions.length === 1) {
            map.setView(positions[0], 14);
            return;
        }

        const bounds = L.latLngBounds(
            positions.map((position) => L.latLng(position)),
        );

        map.fitBounds(bounds, {
            padding: [40, 40],
            maxZoom: 15,
        });
    }, [map, positions]);

    return null;
}

export default function ServiceDetailsMap({
    points = [],
    boundary,
    servicePoints,
}: ServiceDetailsMapProps) {
    const displayedPoints = servicePoints ?? points;

    const markerIcon = useMemo(() => createMarkerIcon(), []);

    const boundaryPositions = useMemo(
        () => getOuterBoundary(boundary),
        [boundary],
    );

    const markerPositions = useMemo<LatLngExpression[]>(
        () =>
            displayedPoints.map(
                (point): LatLngExpression => [point.lat, point.lng],
            ),
        [displayedPoints],
    );

    const allPositions = useMemo<LatLngExpression[]>(
        () => [...markerPositions, ...boundaryPositions],
        [markerPositions, boundaryPositions],
    );

    const initialCenter: LatLngExpression =
        markerPositions[0] ?? boundaryPositions[0] ?? DEFAULT_CENTER;

    return (
        <div className="h-120 w-full overflow-hidden rounded-xl border border-gray-200">
            <MapContainer
                center={initialCenter}
                zoom={13}
                scrollWheelZoom
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapFitBounds positions={allPositions} />

                {boundaryPositions.length >= 3 && (
                    <Polygon
                        positions={boundaryPositions}
                        pathOptions={{
                            color: "#2563eb",
                            weight: 3,
                            opacity: 0.9,
                            fillColor: "#3b82f6",
                            fillOpacity: 0.15,
                        }}
                    />
                )}

                {displayedPoints.map((point) => (
                    <Marker
                        key={point.id}
                        position={[point.lat, point.lng]}
                        icon={markerIcon}
                    />
                ))}
            </MapContainer>
        </div>
    );
}
