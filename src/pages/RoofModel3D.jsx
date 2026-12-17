import React, { useState } from 'react';
import {
  AlertTriangle,
  Box,
  Compass,
  Eye,
  Grid,
  RotateCcw,
  Sun,
  SunMedium,
} from 'lucide-react';
import { useSolar } from '../context/SolarContext';
import RoofScene3D from '../components/RoofScene3D';
import { formatNumber } from '../utils/formatters';

export function RoofModel3D() {
  const { activeBuilding, buildings, selectBuilding, panelLayout } = useSolar();

  const [showPanels, setShowPanels] = useState(true);
  const [showObstacles, setShowObstacles] = useState(true);
  const [showShadows, setShowShadows] = useState(true);
  const [viewMode, setViewMode] = useState('architectural');
  const [sunHour, setSunHour] = useState(13);
  const [resetSignal, setResetSignal] = useState(0);

  const formattedHour = `${String(Math.floor(sunHour)).padStart(2, '0')}:${
    sunHour % 1 === 0.5 ? '30' : '00'
  }`;

  return (
    <div className="space-y-5">
      {/* Controls & Visualization Mode Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solar-border bg-solar-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select building 3D model"
            value={activeBuilding.id}
            onChange={(e) => selectBuilding(e.target.value)}
            className="rounded-lg border border-solar-border bg-solar-secondary px-3 py-1.5 text-xs font-medium text-solar-text focus:border-solar-amber/50 focus:outline-none"
          >
            {buildings.map((b) => (
              <option key={b.id} value={b.id} className="bg-[#0D1422]">
                {b.name} ({b.city})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowPanels((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showPanels
                ? 'border-solar-amber/40 bg-solar-amber/10 text-solar-amber'
                : 'border-solar-border bg-solar-secondary text-solar-muted'
            }`}
          >
            <Grid className="h-3.5 w-3.5" />
            Solar Panels ({panelLayout.panelCount})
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
            <AlertTriangle className="h-3.5 w-3.5" />
            Obstacles ({activeBuilding.roof.obstacles.length})
          </button>

          <button
            type="button"
            onClick={() => setShowShadows((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showShadows
                ? 'border-solar-blue/40 bg-solar-blue/10 text-solar-blue'
                : 'border-solar-border bg-solar-secondary text-solar-muted'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Daylight Shadows
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Visualization Mode Switcher */}
          <div className="flex items-center rounded-lg border border-solar-border bg-solar-secondary p-0.5">
            {[
              { id: 'architectural', label: 'Architectural' },
              { id: 'irradiance', label: 'Irradiance' },
              { id: 'blueprint', label: 'Blueprint' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === mode.id
                    ? 'bg-solar-amber text-slate-950'
                    : 'text-solar-muted hover:text-solar-text'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setResetSignal((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-solar-border bg-solar-secondary px-3 py-1.5 text-xs font-medium text-solar-text transition hover:border-solar-amber/40"
          >
            <RotateCcw className="h-3.5 w-3.5 text-solar-amber" />
            Reset Camera
          </button>
        </div>
      </div>

      {/* 3D Viewport + Side Inspector */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="relative h-[560px] overflow-hidden rounded-xl border border-solar-border bg-[#080D18] shadow-panel xl:col-span-9">
          <RoofScene3D
            building={activeBuilding}
            panelLayout={panelLayout}
            showPanels={showPanels}
            showObstacles={showObstacles}
            showShadows={showShadows}
            viewMode={viewMode}
            sunHour={sunHour}
            resetSignal={resetSignal}
          />

          {/* Top-Left Sample Model Label */}
          <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-solar-border bg-[#0D1422]/90 px-3 py-1.5 text-xs font-medium text-solar-text backdrop-blur-md">
              <Box className="h-3.5 w-3.5 text-solar-amber" />
              {activeBuilding.name}
            </span>
            <span className="rounded-lg border border-solar-blue/30 bg-[#0D1422]/90 px-2.5 py-1.5 text-[11px] text-solar-blue backdrop-blur-md">
              Parametric Sample Building Model (Demo Geometry)
            </span>
          </div>

          {/* Bottom-Left Controls Hint */}
          <div className="pointer-events-none absolute bottom-4 left-4 rounded-lg border border-solar-border bg-[#0D1422]/85 px-3 py-1.5 text-[11px] text-solar-muted backdrop-blur-md">
            Left-drag: Rotate • Scroll: Zoom • Right-drag: Pan
          </div>

          {/* Bottom-Right Sun Path Slider */}
          <div className="absolute bottom-4 right-4 w-64 rounded-xl border border-solar-border bg-[#0D1422]/90 p-3 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-solar-text">
                <SunMedium className="h-3.5 w-3.5 text-solar-amber" />
                Sun Time Simulation
              </span>
              <span className="font-mono text-solar-amber">{formattedHour}</span>
            </div>
            <input
              type="range"
              min={7}
              max={17}
              step={0.5}
              value={sunHour}
              onChange={(e) => setSunHour(Number(e.target.value))}
              aria-label="Sun time of day"
              className="mt-2 h-1.5 w-full cursor-pointer accent-[#F5B942]"
            />
          </div>
        </div>

        {/* Right Structural & Telemetry Sidebar */}
        <aside className="space-y-4 xl:col-span-3">
          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-text">
              <Eye className="h-4 w-4 text-solar-blue" />
              3D Envelope Dimensions
            </h3>
            <div className="mt-4 divide-y divide-solar-border/60 text-xs">
              <div className="flex justify-between py-2.5">
                <span className="text-solar-muted">Width (East–West)</span>
                <span className="font-mono text-solar-text">
                  {activeBuilding.roof.dimensions.widthM} m
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-solar-muted">Depth (North–South)</span>
                <span className="font-mono text-solar-text">
                  {activeBuilding.roof.dimensions.depthM} m
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-solar-muted">Building Height</span>
                <span className="font-mono text-solar-text">
                  {activeBuilding.roof.dimensions.heightM} m
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-solar-muted">Parapet Clearance</span>
                <span className="font-mono text-solar-text">
                  {activeBuilding.roof.dimensions.parapetM} m
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-solar-muted">Panel Tilt Angle</span>
                <span className="font-mono text-solar-amber">
                  {activeBuilding.roof.tiltDeg}°
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-text">
              <Compass className="h-4 w-4 text-solar-amber" />
              Active Array Summary
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="rounded-lg border border-solar-border bg-solar-secondary/60 p-3">
                <p className="text-[11px] text-solar-muted">Rendered Modules</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-solar-text">
                  {formatNumber(panelLayout.panelCount)} panels
                </p>
              </div>
              <div className="rounded-lg border border-solar-border bg-solar-secondary/60 p-3">
                <p className="text-[11px] text-solar-muted">Modeled DC Capacity</p>
                <p className="mt-0.5 font-mono text-lg font-semibold text-solar-amber">
                  {panelLayout.installedCapacityKw} kW
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default RoofModel3D;
