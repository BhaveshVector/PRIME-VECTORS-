import React, { useState } from 'react';
import { Loader2, MapPin, Search, Sparkles } from 'lucide-react';
import { useSolar } from '../context/SolarContext';

export function SearchBar({
  placeholder = 'Search building, street address, or coordinates (e.g. Austin, San Diego, Phoenix)...',
  buttonLabel = 'Analyze Rooftop',
  compact = false,
  onAnalyzed,
}) {
  const { buildings, activeBuilding, selectBuilding, runBuildingAnalysis, analysisStatus } =
    useSolar();
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const isAnalyzing = analysisStatus === 'analyzing';

  const filteredPresets = buildings.filter((b) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      b.name.toLowerCase().includes(q) ||
      b.city.toLowerCase().includes(q) ||
      b.address.toLowerCase().includes(q)
    );
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowSuggestions(false);
    const result = await runBuildingAnalysis(query || activeBuilding.name);
    if (result && onAnalyzed) onAnalyzed(result);
  };

  const handlePickPreset = (building) => {
    setQuery(building.name);
    setShowSuggestions(false);
    selectBuilding(building.id);
    if (onAnalyzed) onAnalyzed(building);
  };

  return (
    <div className="relative w-full">
      <form
        onSubmit={handleSubmit}
        className={`flex w-full items-center gap-2 rounded-xl border border-solar-border bg-solar-secondary/80 transition focus-within:border-solar-amber/50 ${
          compact ? 'px-2.5 py-1.5' : 'p-1.5 pl-3.5'
        }`}
      >
        <Search className="h-4 w-4 shrink-0 text-solar-muted" />
        <input
          type="text"
          value={query}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Building or location search"
          className="w-full bg-transparent text-sm text-solar-text placeholder:text-solar-muted/70 focus:outline-none"
        />
        {!compact && (
          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-solar-amber px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-[#f7c65f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                {buttonLabel}
              </>
            )}
          </button>
        )}
      </form>

      {showSuggestions && filteredPresets.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-40 mt-1.5 overflow-hidden rounded-xl border border-solar-border bg-solar-sidebar shadow-2xl">
          <div className="border-b border-solar-border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-solar-muted">
            Verified Demo Sites &amp; Recent Scans
          </div>
          <div className="max-h-60 divide-y divide-solar-border/50 overflow-y-auto">
            {filteredPresets.map((b) => (
              <button
                key={b.id}
                type="button"
                onMouseDown={() => handlePickPreset(b)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-solar-secondary/70"
              >
                <div className="flex items-center gap-2.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-solar-blue" />
                  <div>
                    <p className="text-xs font-medium text-solar-text">{b.name}</p>
                    <p className="text-[11px] text-solar-muted">
                      {b.address}, {b.city}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-solar-amber">
                  {b.solar.recommendedCapacityKw} kW
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchBar;
