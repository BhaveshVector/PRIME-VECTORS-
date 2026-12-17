import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { SAMPLE_BUILDINGS } from '../data/mockData';
import { analyzeBuilding } from '../services/api';
import { calculateFinancialROI, calculatePanelLayout } from '../utils/calculations';

const SolarContext = createContext(null);

export function SolarProvider({ children }) {
  const [buildings, setBuildings] = useState(SAMPLE_BUILDINGS);
  const [activeBuildingId, setActiveBuildingId] = useState(SAMPLE_BUILDINGS[0].id);
  const [analysisStatus, setAnalysisStatus] = useState('ready'); // 'idle' | 'analyzing' | 'ready' | 'error'
  const [errorMessage, setErrorMessage] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Demo Telemetry Active',
      detail: 'Operating on local illustrative dataset. Connect backend in Settings.',
      time: 'Just now',
      read: false,
    },
    {
      id: 'notif-2',
      title: 'Meridian Logistics Hub Verified',
      detail: '694 panel array optimization completed with 78.0% roof utilization.',
      time: '12m ago',
      read: false,
    },
  ]);

  const activeBuilding = useMemo(
    () => buildings.find((b) => b.id === activeBuildingId) || buildings[0],
    [buildings, activeBuildingId]
  );

  // Financial parameters tied to active building (user can override on Financial ROI page)
  const [roiOverrides, setRoiOverrides] = useState({});
  const roiParams = useMemo(() => {
    const defaults = activeBuilding.financialDefaults;
    const overrides = roiOverrides[activeBuilding.id] || {};
    return {
      ...defaults,
      specificYieldKwhPerKw: activeBuilding.solar.specificYieldKwhPerKw,
      ...overrides,
    };
  }, [activeBuilding, roiOverrides]);

  const roiResult = useMemo(() => calculateFinancialROI(roiParams), [roiParams]);

  // Panel layout configuration tied to active building
  const [panelOverrides, setPanelOverrides] = useState({});
  const panelConfig = useMemo(() => {
    const overrides = panelOverrides[activeBuilding.id] || {};
    return {
      panelWattageW: activeBuilding.solar.panelWattageW || 450,
      panelSpacingM: 0.25,
      orientation: 'South',
      layoutMode: 'landscape',
      minObstacleClearanceM: 1.0,
      ...overrides,
    };
  }, [activeBuilding, panelOverrides]);

  const panelLayout = useMemo(
    () =>
      calculatePanelLayout({
        roofWidthM: activeBuilding.roof.dimensions.widthM,
        roofDepthM: activeBuilding.roof.dimensions.depthM,
        obstacles: activeBuilding.roof.obstacles,
        specificYieldKwhPerKw: activeBuilding.solar.specificYieldKwhPerKw,
        panelEfficiencyPct: activeBuilding.solar.panelEfficiencyPct,
        ...panelConfig,
      }),
    [activeBuilding, panelConfig]
  );

  const [settings, setSettings] = useState({
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
    useMockData: import.meta.env.VITE_USE_MOCK_DATA !== 'false',
    defaultPanelWattage: 450,
    currency: 'USD',
    highPrecisionTelemetry: true,
    autoSyncRoiCapacity: false,
  });

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (title, message, type = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type }]);
      setNotifications((prev) => [
        { id, title, detail: message, time: 'Just now', read: false },
        ...prev.slice(0, 9),
      ]);
      setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const selectBuilding = useCallback(
    (buildingId) => {
      const target = buildings.find((b) => b.id === buildingId);
      if (target) {
        setActiveBuildingId(target.id);
        setErrorMessage(null);
        setAnalysisStatus('ready');
        notify('Workspace Switched', `Loaded rooftop telemetry for ${target.name}`, 'success');
      }
    },
    [buildings, notify]
  );

  const runBuildingAnalysis = useCallback(
    async (query) => {
      if (!query || !query.trim()) {
        notify('Search Required', 'Enter a building name, street address, or city.', 'warning');
        return null;
      }
      setAnalysisStatus('analyzing');
      setErrorMessage(null);
      try {
        const res = await analyzeBuilding(query.trim());
        const analyzed = res.building;
        setBuildings((prev) => {
          const exists = prev.some((b) => b.id === analyzed.id);
          return exists
            ? prev.map((b) => (b.id === analyzed.id ? analyzed : b))
            : [analyzed, ...prev];
        });
        setActiveBuildingId(analyzed.id);
        setAnalysisStatus('ready');
        notify(
          'Rooftop Analysis Complete',
          `${analyzed.name} (${analyzed.roof.usableAreaSqm} m² usable, ${analyzed.solar.recommendedCapacityKw} kW)`,
          'success'
        );
        return analyzed;
      } catch (err) {
        const msg = err?.message || 'Unable to analyze building rooftop.';
        setErrorMessage(msg);
        setAnalysisStatus('error');
        notify('Analysis Failed', msg, 'error');
        return null;
      }
    },
    [notify]
  );

  const updateRoiParams = useCallback(
    (patch) => {
      setRoiOverrides((prev) => ({
        ...prev,
        [activeBuilding.id]: {
          ...(prev[activeBuilding.id] || {}),
          ...patch,
        },
      }));
    },
    [activeBuilding.id]
  );

  const resetRoiParams = useCallback(() => {
    setRoiOverrides((prev) => {
      const next = { ...prev };
      delete next[activeBuilding.id];
      return next;
    });
    notify('Parameters Reset', 'Restored baseline financial assumptions.', 'info');
  }, [activeBuilding.id, notify]);

  const updatePanelConfig = useCallback(
    (patch) => {
      setPanelOverrides((prev) => ({
        ...prev,
        [activeBuilding.id]: {
          ...(prev[activeBuilding.id] || {}),
          ...patch,
        },
      }));
    },
    [activeBuilding.id]
  );

  const syncLayoutToRoi = useCallback(() => {
    updateRoiParams({ systemCapacityKw: panelLayout.installedCapacityKw });
    notify(
      'Capacity Synced',
      `Applied ${panelLayout.installedCapacityKw} kW (${panelLayout.panelCount} panels) to Financial ROI.`,
      'success'
    );
  }, [panelLayout.installedCapacityKw, panelLayout.panelCount, updateRoiParams, notify]);

  const value = {
    buildings,
    activeBuilding,
    activeBuildingId,
    analysisStatus,
    errorMessage,
    clearError: () => setErrorMessage(null),
    selectBuilding,
    runBuildingAnalysis,
    roiParams,
    roiResult,
    updateRoiParams,
    resetRoiParams,
    panelConfig,
    panelLayout,
    updatePanelConfig,
    syncLayoutToRoi,
    settings,
    setSettings,
    toasts,
    dismissToast,
    notifications,
    markAllNotificationsRead,
    notify,
  };

  return <SolarContext.Provider value={value}>{children}</SolarContext.Provider>;
}

export function useSolar() {
  const ctx = useContext(SolarContext);
  if (!ctx) {
    throw new Error('useSolar must be used within a SolarProvider');
  }
  return ctx;
}
