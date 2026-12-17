import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  Compass,
  Eye,
  Layers,
  Maximize,
  Radar,
  Ruler,
  Sun,
} from 'lucide-react';
import { useSolar } from '../context/SolarContext';
import SearchBar from '../components/SearchBar';
import SatelliteMap from '../components/SatelliteMap';
import BuildingCard from '../components/BuildingCard';
import { formatCoords, formatNumber, formatPercent } from '../utils/formatters';

export function SatelliteAnalysis() {
  const navigate = useNavigate();
  const {
    buildings,
    activeBuilding,
    selectBuilding,
    runBuildingAnalysis,
    analysisStatus,
  } = useSolar();

  const [showBoundary, setShowBoundary] = useState(true);
  const [showObstacles, setShowObstacles] = useState(true);
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [layerMode, setLayerMode] = useState(undefined);

  const obstacleCoveragePct = Number(
    ((activeBuilding.roof.obstacleAreaSqm / activeBuilding.roof.totalAreaSqm) * 100).toFixed(1)
  );

  return (
    <div className="space-y-5">
      {/* Top Geospatial Workspace Toolbar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-solar-border bg-solar-card p-4 lg:flex-row lg:items-center">
        <div className="w-full lg:max-w-xl">
          <SearchBar placeholder="Search street address, facility name, or city for rooftop segmentation..." />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBoundary((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showBoundary
                ? 'border-solar-amber/40 bg-solar-amber/10 text-solar-amber'
                : 'border-solar-border bg-solar-secondary text-solar-muted'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Boundary
          </button>
          <button
            type="button"
            onClick={() => setShowObstacles((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showObstacles
                ? 'border-solar-danger/40 bg-solar-danger/10 text-solar-danger'
                : 'border-solar-border bg-solar-secondary text-solar-muted'
            }`}
          >
            <AlertOctagon className="h-3.5 w-3.5" />
            Obstacles
          </button>
          <button
            type="button"
            onClick={() => setShowMeasurements((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showMeasurements
                ? 'border-solar-blue/40 bg-solar-blue/10 text-solar-blue'
                : 'border-solar-border bg-solar-secondary text-solar-muted'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            Measurements
          </button>
        </div>
      </div>

      {/* Main Map + Right Side Analysis Panel */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Map Canvas */}
        <div className="space-y-4 xl:col-span-8">
          <SatelliteMap
            building={activeBuilding}
            height={540}
            showBoundary={showBoundary}
            showObstacles={showObstacles}
            showMeasurements={showMeasurements}
            layerMode={layerMode}
            onLayerChange={setLayerMode}
            isAnalyzing={analysisStatus === 'analyzing'}
            onAnalyze={() => runBuildingAnalysis(activeBuilding.name)}
          />

          {/* Quick Building Switcher */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {buildings.slice(0, 4).map((b) => (
              <BuildingCard
                key={b.id}
                building={b}
                isActive={b.id === activeBuilding.id}
                onSelect={selectBuilding}
              />
            ))}
          </div>
        </div>

        {/* Right Side Analysis Panel */}
        <aside className="space-y-4 xl:col-span-4">
          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <div className="flex items-center justify-between border-b border-solar-border pb-3.5">
              <div>
                <h3 className="text-sm font-semibold text-solar-text">
                  Rooftop Telemetry Readout
                </h3>
                <p className="font-mono text-[11px] text-solar-muted">
                  {formatCoords(activeBuilding.coordinates.lat, activeBuilding.coordinates.lng)}
                </p>
              </div>
              <Radar className="h-5 w-5 text-solar-amber" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-solar-border bg-solar-secondary/60 p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-solar-muted">
                  <Maximize className="h-3 w-3 text-solar-blue" />
                  Total Roof Area
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-solar-text">
                  {formatNumber(activeBuilding.roof.totalAreaSqm)} m²
                </p>
              </div>
              <div className="rounded-lg border border-solar-border bg-solar-secondary/60 p-3">
                <p className="flex items-center gap-1.5 text-[11px] text-solar-muted">
                  <Layers className="h-3 w-3 text-solar-amber" />
                  Usable Roof Area
                </p>
                <p className="mt-1 font-mono text-lg font-semibold text-solar-amber">
                  {formatNumber(activeBuilding.roof.usableAreaSqm)} m²
                </p>
              </div>
              <div className="rounded-lg border border-solar-border bg-solar-secondary/60 p-3">
                <p className="text-[11px] text-solar-muted">Obstacle Coverage</p>
                <p className="mt-1 font-mono text-base font-semibold text-solar-danger">
                  {formatPercent(obstacleCoveragePct)}
                </p>
                <p className="text-[10px] text-solar-muted">
                  {formatNumber(activeBuilding.roof.obstacleAreaSqm)} m² excluded
                </p>
              </div>
              <div className="rounded-lg border border-solar-border bg-solar-secondary/60 p-3">
                <p className="text-[11px] text-solar-muted">Shadow Percentage</p>
                <p className="mt-1 font-mono text-base font-semibold text-solar-blue">
                  {formatPercent(activeBuilding.roof.shadowCoveragePct)}
                </p>
                <p className="text-[10px] text-solar-muted">Annual mean shading</p>
              </div>
            </div>

            <div className="mt-4 divide-y divide-solar-border/60 rounded-lg border border-solar-border bg-solar-sidebar px-3.5">
              <div className="flex items-center justify-between py-2.5 text-xs">
                <span className="flex items-center gap-2 text-solar-muted">
                  <Compass className="h-3.5 w-3.5 text-solar-blue" />
                  Roof Orientation
                </span>
                <span className="font-mono text-solar-text">
                  {activeBuilding.roof.orientation}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-xs">
                <span className="flex items-center gap-2 text-solar-muted">
                  <Sun className="h-3.5 w-3.5 text-solar-amber" />
                  Sunlight Exposure
                </span>
                <span className="font-mono text-solar-text">
                  {formatNumber(activeBuilding.roof.sunlightHoursPerYear)} hrs/yr
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5 text-xs">
                <span className="text-solar-muted">Solar Irradiance</span>
                <span className="font-mono text-solar-success">
                  {formatNumber(activeBuilding.roof.irradianceKwhSqmYr)} kWh/m²/yr
                </span>
              </div>
            </div>

            {/* Detected Obstacles List */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-solar-muted">
                Detected Rooftop Obstacles ({activeBuilding.roof.obstacles.length})
              </h4>
              <div className="mt-2.5 space-y-2">
                {activeBuilding.roof.obstacles.map((obs) => (
                  <div
                    key={obs.id}
                    className="flex items-center justify-between rounded-lg border border-solar-border/70 bg-solar-secondary/40 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-solar-text">{obs.label}</p>
                      <p className="text-[10px] text-solar-muted">
                        Type: {obs.type} • Height: {obs.heightM}m
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-solar-muted">
                      {obs.widthM}×{obs.depthM}m
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => navigate('/roof-3d')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-solar-amber px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-[#f7c65f]"
              >
                <Eye className="h-3.5 w-3.5" />
                Open 3D Roof Model
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/panel-layout')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-solar-border bg-solar-secondary px-4 py-2 text-xs font-medium text-solar-text transition hover:border-solar-blue/40"
              >
                Configure Solar Panel Layout
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default SatelliteAnalysis;
