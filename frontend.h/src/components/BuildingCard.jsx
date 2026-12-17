import React from 'react';
import { Building2, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { formatCoords, formatNumber } from '../utils/formatters';

export function BuildingCard({ building, isActive, onSelect }) {
  const statusStyles = {
    Verified: 'bg-solar-success/10 text-solar-success border-solar-success/25',
    Completed: 'bg-solar-blue/10 text-solar-blue border-solar-blue/25',
    Reviewing: 'bg-solar-warning/10 text-solar-warning border-solar-warning/25',
  };

  return (
    <button
      type="button"
      onClick={() => onSelect && onSelect(building.id)}
      className={`w-full rounded-xl border p-4 text-left transition ${
        isActive
          ? 'border-solar-amber/60 bg-solar-secondary shadow-glow'
          : 'border-solar-border bg-solar-card hover:border-slate-400/30 hover:bg-solar-secondary/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-solar-border bg-solar-sidebar">
            <Building2 className="h-4 w-4 text-solar-amber" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-solar-text">{building.name}</h4>
            <p className="flex items-center gap-1 text-xs text-solar-muted">
              <MapPin className="h-3 w-3 text-solar-blue" />
              {building.city}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${
            statusStyles[building.analysisStatus] || statusStyles.Completed
          }`}
        >
          {building.analysisStatus === 'Reviewing' ? (
            <Clock className="h-2.5 w-2.5" />
          ) : (
            <CheckCircle2 className="h-2.5 w-2.5" />
          )}
          {building.analysisStatus}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-solar-border/70 pt-3">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-solar-muted">Usable Roof</p>
          <p className="font-mono text-xs font-semibold text-solar-text">
            {formatNumber(building.roof.usableAreaSqm)} m²
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-solar-muted">Capacity</p>
          <p className="font-mono text-xs font-semibold text-solar-amber">
            {building.solar.recommendedCapacityKw} kW
          </p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-solar-muted">Coords</p>
          <p className="truncate font-mono text-[11px] text-solar-muted">
            {formatCoords(building.coordinates.lat, building.coordinates.lng)}
          </p>
        </div>
      </div>
    </button>
  );
}

export default BuildingCard;
