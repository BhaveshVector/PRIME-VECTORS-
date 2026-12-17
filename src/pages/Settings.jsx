import React, { useState } from 'react';
import { CheckCircle2, Database, Key, RefreshCw, Save, Server } from 'lucide-react';
import { useSolar } from '../context/SolarContext';
import { apiClient } from '../services/api';

export function Settings() {
  const { settings, setSettings, notify } = useSolar();
  const [testingConn, setTestingConn] = useState(false);
  const [connStatus, setConnStatus] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    notify('Settings Saved', 'Platform preferences updated for this session.', 'success');
  };

  const handleTestBackend = async () => {
    setTestingConn(true);
    setConnStatus(null);
    try {
      await apiClient.get('/health', { baseURL: settings.apiBaseUrl, timeout: 3500 });
      setConnStatus({ ok: true, text: `Connected to ${settings.apiBaseUrl}` });
      notify('Backend Reachable', 'Health endpoint responded successfully.', 'success');
    } catch {
      setConnStatus({
        ok: false,
        text: `Backend offline at ${settings.apiBaseUrl}. Using local mock dataset.`,
      });
      notify(
        'Backend Offline',
        'Could not reach API server — staying on local demo data.',
        'warning'
      );
    } finally {
      setTestingConn(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-solar-border bg-solar-card p-6 shadow-panel">
        <h2 className="text-base font-semibold text-solar-text">
          Backend API &amp; Telemetry Settings
        </h2>
        <p className="mt-1 text-xs text-solar-muted">
          Configure REST API endpoints for your backend integration and toggle between demo mock data and live services.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-5 text-xs">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 font-medium text-solar-muted">
              <Server className="h-3.5 w-3.5 text-solar-blue" />
              VITE_API_BASE_URL
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={settings.apiBaseUrl}
                onChange={(e) => setSettings((s) => ({ ...s, apiBaseUrl: e.target.value }))}
                className="flex-1 rounded-lg border border-solar-border bg-solar-secondary px-3.5 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleTestBackend}
                disabled={testingConn}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-solar-border bg-solar-secondary px-4 py-2 font-medium text-solar-text transition hover:border-solar-blue/40"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${testingConn ? 'animate-spin' : ''}`} />
                Test Connection
              </button>
            </div>
            {connStatus && (
              <p
                className={`mt-2 text-[11px] ${
                  connStatus.ok ? 'text-solar-success' : 'text-solar-warning'
                }`}
              >
                {connStatus.text}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-solar-border bg-solar-secondary/50 p-4">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-solar-text">
                  <Database className="h-3.5 w-3.5 text-solar-amber" />
                  Use Local Demo Mock Data
                </p>
                <p className="mt-1 text-[11px] text-solar-muted">
                  Routes service calls to src/data/mockData.js
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.useMockData}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, useMockData: e.target.checked }))
                }
                className="h-4 w-4 accent-[#F5B942]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-solar-border bg-solar-secondary/50 p-4">
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-solar-text">
                  <CheckCircle2 className="h-3.5 w-3.5 text-solar-success" />
                  High-Precision Telemetry
                </p>
                <p className="mt-1 text-[11px] text-solar-muted">
                  Display decimal precision in CAD &amp; ROI tables
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.highPrecisionTelemetry}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, highPrecisionTelemetry: e.target.checked }))
                }
                className="h-4 w-4 accent-[#38BDF8]"
              />
            </label>
          </div>

          <div className="rounded-xl border border-solar-border bg-solar-sidebar p-4">
            <p className="flex items-center gap-1.5 font-semibold text-solar-text">
              <Key className="h-3.5 w-3.5 text-solar-blue" />
              Satellite Tile Provider Status
            </p>
            <p className="mt-1 text-[11px] text-solar-muted">
              {import.meta.env.VITE_SATELLITE_API_KEY
                ? 'Custom satellite tile API key detected in environment variables.'
                : 'No satellite API key configured (VITE_SATELLITE_API_KEY is empty). Using OpenStreetMap & Illustrative Aerial Preview fallback.'}
            </p>
          </div>

          <div className="flex justify-end border-t border-solar-border pt-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-solar-amber px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-[#f7c65f]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Settings;
