import React, { useEffect, useMemo, useState } from 'react';
import {
  CircleMarker,
  MapContainer,
  Polygon,
  Polyline,
  TileLayer,
  Tooltip as LeafletTooltip,
  useMap,
} from 'react-leaflet';
import {
  Crosshair,
  Layers,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  Radar,
  Ruler,
  ShieldAlert,
} from 'lucide-react';
import { formatCoords, formatNumber } from '../utils/formatters';

function MapController({ center, zoom, mapRef }) {
  const map = useMap();

  useEffect(() => {
    mapRef.current = map;
  }, [map, mapRef]);

  useEffect(() => {
    if (center) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);

  return null;
}

/**
 * Interactive Geospatial Rooftop Map with graceful OpenStreetMap & Illustrative Aerial fallback.
 * Never displays a fake live satellite link when no satellite API key is configured.
 */
export function SatelliteMap({
  building,
  height = 420,
  compact = false,
  onAnalyze,
  isAnalyzing = false,
  showObstacles = true,
  showMeasurements = true,
  showBoundary = true,
  layerMode: controlledLayer,
  onLayerChange,
}) {
  const satelliteTileUrl = import.meta.env.VITE_SATELLITE_TILE_URL;
  const satelliteApiKey = import.meta.env.VITE_SATELLITE_API_KEY;
  const hasRealSatelliteKey = Boolean(satelliteTileUrl && satelliteApiKey);

  const [internalLayer, setInternalLayer] = useState(
    hasRealSatelliteKey ? 'satellite-api' : 'osm-dark'
  );
  const [tileOfflineFallback, setTileOfflineFallback] = useState(false);
  const [localZoom, setLocalZoom] = useState(18);
  const mapRef = React.useRef(null);

  const activeLayer = controlledLayer || internalLayer;
  const setLayer = (next) => {
    setInternalLayer(next);
    if (onLayerChange) onLayerChange(next);
  };

  const center = useMemo(
    () => [building.coordinates.lat, building.coordinates.lng],
    [building.coordinates.lat, building.coordinates.lng]
  );

  // Compute approximate lat/lng positions for obstacles inside the roof polygon
  const obstacleCoords = useMemo(() => {
    const { widthM, depthM } = building.roof.dimensions;
    const poly = building.roof.polygon;
    const minLat = Math.min(...poly.map((p) => p[0]));
    const maxLat = Math.max(...poly.map((p) => p[0]));
    const minLng = Math.min(...poly.map((p) => p[1]));
    const maxLng = Math.max(...poly.map((p) => p[1]));
    const midLat = (minLat + maxLat) / 2;
    const midLng = (minLng + maxLng) / 2;
    const latSpan = maxLat - minLat;
    const lngSpan = maxLng - minLng;

    return building.roof.obstacles.map((obs) => ({
      ...obs,
      lat: midLat - (obs.zM / depthM) * latSpan,
      lng: midLng + (obs.xM / widthM) * lngSpan,
    }));
  }, [building]);

  // Measurement axis line across top edge of polygon
  const measurementLine = useMemo(() => {
    const p = building.roof.polygon;
    if (!p || p.length < 2) return [];
    return [p[0], p[1]];
  }, [building.roof.polygon]);

  const handleZoomIn = () => {
    if (activeLayer === 'illustrative' || tileOfflineFallback) {
      setLocalZoom((z) => Math.min(21, z + 1));
    } else if (mapRef.current) {
      mapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (activeLayer === 'illustrative' || tileOfflineFallback) {
      setLocalZoom((z) => Math.max(15, z - 1));
    } else if (mapRef.current) {
      mapRef.current.zoomOut();
    }
  };

  const handleRecenter = () => {
    if (mapRef.current) {
      mapRef.current.setView(center, 18, { animate: true });
    }
    setLocalZoom(18);
  };

  const showIllustrativeCanvas = activeLayer === 'illustrative' || tileOfflineFallback;

  const tileUrl = useMemo(() => {
    if (activeLayer === 'satellite-api' && hasRealSatelliteKey) {
      return satelliteTileUrl.replace('{apikey}', satelliteApiKey);
    }
    if (activeLayer === 'osm-standard') {
      return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    }
    return 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
  }, [activeLayer, hasRealSatelliteKey, satelliteTileUrl, satelliteApiKey]);

  const illustrativeScale = 1 + (localZoom - 18) * 0.16;

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-solar-border bg-[#0A1120]"
      style={{ height }}
    >
      {showIllustrativeCanvas ? (
        /* Illustrative Aerial Rooftop Fallback Canvas */
        <div className="bg-tech-grid relative flex h-full w-full items-center justify-center overflow-hidden bg-[#09111E]">
          {/* Simulated surrounding urban parcel blocks */}
          <div
            className="relative flex items-center justify-center transition-transform duration-300"
            style={{ transform: `scale(${illustrativeScale})` }}
          >
            {/* Outer parcel */}
            <div className="relative flex h-[280px] w-[420px] items-center justify-center rounded-lg border border-slate-700/40 bg-[#0D1729]/80 p-8">
              {/* Road markings */}
              <div className="pointer-events-none absolute -bottom-10 left-0 right-0 h-6 border-t border-dashed border-slate-600/30" />

              {/* Building Roof Footprint */}
              <div
                className={`relative flex items-center justify-center rounded border-2 transition-all ${
                  showBoundary
                    ? 'border-solar-amber bg-[#162338] shadow-[0_0_30px_rgba(245,185,66,0.14)]'
                    : 'border-slate-500/40 bg-[#162338]'
                }`}
                style={{ width: '270px', height: '190px' }}
              >
                {/* Solar zone shading */}
                <div className="inset-3 absolute rounded-sm border border-dashed border-solar-blue/40 bg-solar-blue/5" />

                {/* Measurement Overlay */}
                {showMeasurements && (
                  <>
                    <div className="absolute -top-6 left-0 right-0 flex items-center justify-between text-[10px] font-mono text-solar-blue">
                      <span>|◄</span>
                      <span className="rounded bg-[#0D1422] px-1.5 py-0.5 border border-solar-blue/30">
                        {building.roof.dimensions.widthM} m
                      </span>
                      <span>►|</span>
                    </div>
                    <div className="absolute -right-14 top-0 bottom-0 flex flex-col items-center justify-between text-[10px] font-mono text-solar-blue">
                      <span>▲</span>
                      <span className="rounded bg-[#0D1422] px-1.5 py-0.5 border border-solar-blue/30">
                        {building.roof.dimensions.depthM} m
                      </span>
                      <span>▼</span>
                    </div>
                  </>
                )}

                {/* Obstacles */}
                {showObstacles &&
                  building.roof.obstacles.map((obs) => {
                    const leftPct = 50 + (obs.xM / building.roof.dimensions.widthM) * 85;
                    const topPct = 50 + (obs.zM / building.roof.dimensions.depthM) * 85;
                    return (
                      <div
                        key={obs.id}
                        title={`${obs.label} (${obs.type})`}
                        className="group absolute -translate-x-1/2 -translate-y-1/2 rounded border border-solar-danger/70 bg-solar-danger/25 px-1.5 py-0.5 text-[9px] font-mono text-red-200"
                        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      >
                        {obs.type}
                      </div>
                    );
                  })}

                <div className="pointer-events-none text-center">
                  <p className="font-mono text-xs font-semibold text-solar-amber">
                    {formatNumber(building.roof.usableAreaSqm)} m² usable
                  </p>
                  <p className="text-[10px] text-solar-muted">
                    {building.roof.orientation}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <MapContainer
          center={center}
          zoom={18}
          zoomControl={false}
          className="h-full w-full"
          style={{ height: '100%', width: '100%' }}
        >
          <MapController center={center} zoom={18} mapRef={mapRef} />
          <TileLayer
            url={tileUrl}
            attribution="&copy; OpenStreetMap contributors &copy; CARTO"
            maxZoom={20}
            eventHandlers={{
              tileerror: () => {
                setTileOfflineFallback(true);
              },
            }}
          />

          {showBoundary && (
            <Polygon
              positions={building.roof.polygon}
              pathOptions={{
                color: '#F5B942',
                weight: 2.5,
                fillColor: '#38BDF8',
                fillOpacity: 0.16,
              }}
            >
              <LeafletTooltip sticky>
                <div className="text-xs">
                  <p className="font-semibold text-solar-text">{building.name}</p>
                  <p className="text-solar-amber">
                    Total: {formatNumber(building.roof.totalAreaSqm)} m² • Usable:{' '}
                    {formatNumber(building.roof.usableAreaSqm)} m²
                  </p>
                </div>
              </LeafletTooltip>
            </Polygon>
          )}

          {showMeasurements && measurementLine.length === 2 && (
            <Polyline
              positions={measurementLine}
              pathOptions={{ color: '#38BDF8', weight: 2, dashArray: '5, 5' }}
            >
              <LeafletTooltip permanent direction="top">
                <span className="font-mono text-[10px]">
                  {building.roof.dimensions.widthM}m × {building.roof.dimensions.depthM}m
                </span>
              </LeafletTooltip>
            </Polyline>
          )}

          {showObstacles &&
            obstacleCoords.map((obs) => (
              <CircleMarker
                key={obs.id}
                center={[obs.lat, obs.lng]}
                radius={6}
                pathOptions={{
                  color: '#EF4444',
                  fillColor: '#EF4444',
                  fillOpacity: 0.55,
                  weight: 1.5,
                }}
              >
                <LeafletTooltip>
                  <span className="text-xs">
                    {obs.label} ({obs.type}, {obs.heightM}m tall)
                  </span>
                </LeafletTooltip>
              </CircleMarker>
            ))}
        </MapContainer>
      )}

      {/* Top-Left Location & Data Source Pill */}
      <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-solar-border bg-[#0D1422]/90 px-3 py-1.5 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-solar-amber" />
          <div>
            <p className="text-xs font-semibold text-solar-text">{building.name}</p>
            <p className="font-mono text-[10px] text-solar-muted">
              {formatCoords(building.coordinates.lat, building.coordinates.lng)}
            </p>
          </div>
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg border border-solar-blue/30 bg-[#0D1422]/90 px-2.5 py-1.5 text-[11px] text-solar-blue backdrop-blur-md">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span>
            {hasRealSatelliteKey && activeLayer === 'satellite-api'
              ? 'Satellite Imagery Connected'
              : showIllustrativeCanvas
                ? 'Illustrative Aerial Preview (Demo Fallback)'
                : 'OpenStreetMap Vector Layer (No Sat API Key)'}
          </span>
        </div>
      </div>

      {/* Top-Right Layer Selector & Controls */}
      <div className="absolute right-3 top-3 z-[400] flex flex-col items-end gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-solar-border bg-[#0D1422]/90 p-1 backdrop-blur-md">
          <Layers className="ml-1.5 h-3.5 w-3.5 text-solar-muted" />
          <select
            aria-label="Map layer selector"
            value={activeLayer}
            onChange={(e) => {
              setTileOfflineFallback(false);
              setLayer(e.target.value);
            }}
            className="bg-transparent px-1.5 py-1 text-xs text-solar-text focus:outline-none"
          >
            {hasRealSatelliteKey && <option value="satellite-api" className="bg-[#0D1422]">Satellite API</option>}
            <option value="osm-dark" className="bg-[#0D1422]">Dark GIS Map (OSM/Carto)</option>
            <option value="osm-standard" className="bg-[#0D1422]">OpenStreetMap Standard</option>
            <option value="illustrative" className="bg-[#0D1422]">Illustrative Aerial Preview</option>
          </select>
        </div>

        <div className="flex flex-col overflow-hidden rounded-lg border border-solar-border bg-[#0D1422]/90 backdrop-blur-md">
          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom in"
            className="p-2 text-solar-muted transition hover:bg-solar-secondary hover:text-solar-text"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom out"
            className="border-t border-solar-border p-2 text-solar-muted transition hover:bg-solar-secondary hover:text-solar-text"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            title="Recenter on rooftop"
            className="border-t border-solar-border p-2 text-solar-muted transition hover:bg-solar-secondary hover:text-solar-amber"
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Legend & Analyze Action */}
      <div className="absolute bottom-3 left-3 right-3 z-[400] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-solar-border bg-[#0D1422]/90 px-3 py-1.5 text-[11px] text-solar-muted backdrop-blur-md">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-solar-amber bg-solar-amber/20" />
            Roof Boundary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-solar-danger" />
            Obstacles ({building.roof.obstacles.length})
          </span>
          {!compact && (
            <span className="inline-flex items-center gap-1.5 text-solar-blue">
              <Ruler className="h-3 w-3" />
              {building.roof.dimensions.widthM}m × {building.roof.dimensions.depthM}m
            </span>
          )}
        </div>

        {onAnalyze && (
          <button
            type="button"
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-solar-amber px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-lg transition hover:bg-[#f7c65f] disabled:opacity-60"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Analyzing Roof...
              </>
            ) : (
              <>
                <Radar className="h-3.5 w-3.5" />
                Analyze Rooftop
              </>
            )}
          </button>
        )}
      </div>

      {compact && (
        <div className="pointer-events-none absolute right-3 bottom-14 z-[400] hidden sm:block">
          <span className="inline-flex items-center gap-1 rounded bg-[#0D1422]/85 px-2 py-0.5 text-[10px] text-solar-muted border border-solar-border">
            <Maximize2 className="h-2.5 w-2.5" />
            Interactive GIS Viewport
          </span>
        </div>
      )}
    </div>
  );
}

export default SatelliteMap;
