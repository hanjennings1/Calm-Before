import { useEffect, useMemo, useState } from "react";
import { CircleMarker, GeoJSON, MapContainer, TileLayer, useMap } from "react-leaflet";
import { geoJSON } from "leaflet";
import SectionHeading from "./SectionHeading";

const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Same severity colors as the alert banner's left borders
const ZONE_COLORS = {
    Extreme: "#b91c1c",
    Severe: "#c2410c",
    Moderate: "#b45309",
    Minor: "#0369a1",
};
const DEFAULT_ZONE_COLOR = "#625D4D";   // ink-muted

// Leaflet draws with SVG attributes, not Tailwind classes, so these are hex values
const MARKER_STYLE = { color: "#FAF6E9", weight: 2, fillColor: "#4A2E3F", fillOpacity: 1 };  // card ring, aubergine fill

function zoneStyle(severity) {
    const color = ZONE_COLORS[severity] ?? DEFAULT_ZONE_COLOR;
    return { color, weight: 2, dashArray: "6 4", fillColor: color, fillOpacity: 0.12 };
}

/** Zoom the map to fit the alert zones, or center on the ZIP when there are none. */
function FitToContent({ lat, lon, zones }) {
    const map = useMap();

    useEffect(() => {
        if (zones.length > 0) {
            const bounds = geoJSON(zones.map((zone) => zone.geometry)).getBounds();
            bounds.extend([lat, lon]);
            map.fitBounds(bounds, { padding: [24, 24], maxZoom: 11 });
        } else {
            map.setView([lat, lon], 10);
        }
    }, [map, lat, lon, zones]);

    return null;
}

function LocationMap({ location, alerts }) {
    const [showZones, setShowZones] = useState(true);
    const { lat, lon, zip, primary_county: primary } = location;

    // Only alerts with a drawn shape can go on the map (zone-based alerts have geometry: null)
    const zones = useMemo(
        () => (alerts.data?.alerts ?? []).filter((alert) => alert.geometry),
        [alerts],
    );

    const place = primary ? `${primary.name}, ${primary.state}` : `ZIP ${zip}`;

    return (
        <section aria-labelledby="map-heading" className="mt-12">
            <SectionHeading id="map-heading" number={4}>
                Get your bearings
            </SectionHeading>
            <p className="mt-3 text-ink-muted">
                {place} ·{" "}
                {zones.length > 0
                    ? `${zones.length} alert zone${zones.length === 1 ? "" : "s"} shown`
                    : "No mapped alert zones right now"}
            </p>

            <div className="mt-3 h-80 overflow-hidden rounded-lg border border-line-strong lg:h-120">
                <MapContainer
                    key={zip}
                    center={[lat, lon]}
                    zoom={10}
                    scrollWheelZoom={false}
                    className="h-full w-full"
                >
                    <TileLayer url={TILE_URL} attribution={TILE_ATTRIBUTION} className="map-tiles-muted" />
                    {showZones &&
                        zones.map((alert) => (
                            <GeoJSON key={alert.id} data={alert.geometry} style={zoneStyle(alert.severity)} />
                        ))}
                    <CircleMarker center={[lat, lon]} radius={7} pathOptions={MARKER_STYLE} />
                    <FitToContent lat={lat} lon={lon} zones={showZones ? zones : []} />
                </MapContainer>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
                {zones.length > 0 ? (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-ink">
                        <input
                            type="checkbox"
                            checked={showZones}
                            onChange={(event) => setShowZones(event.target.checked)}
                            className="h-4 w-4 accent-forest"
                        />
                        Show alert zones
                    </label>
                ) : (
                    <span />
                )}
                <span className="text-xs">Map is a visual aid. All alerts are listed above.</span>
            </div>
        </section>
    );
}

export default LocationMap;