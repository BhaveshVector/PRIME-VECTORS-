import axios from 'axios';
import { SAMPLE_BUILDINGS } from '../data/mockData';
import { calculateFinancialROI, calculatePanelLayout } from '../utils/calculations';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Simulates realistic network latency when operating in demo/mock mode.
 */
const simulateDelay = (ms = 420) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Geocodes a custom address/city using OpenStreetMap Nominatim so the satellite map
 * centers on real coordinates when searching arbitrary locations.
 */
async function geocodeAddress(query) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      query
    )}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) return null;
    const hit = rows[0];
    const lat = parseFloat(hit.lat);
    const lng = parseFloat(hit.lon);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
    return {
      lat,
      lng,
      displayName: hit.display_name,
    };
  } catch {
    return null;
  }
}

/**
 * Finds a matching sample building by ID or location query, or synthesizes
 * a realistic demo rooftop profile for any custom searched address.
 */
function resolveMockBuilding(queryOrId, geoMatch = null) {
  if (!queryOrId) return SAMPLE_BUILDINGS[0];
  const normalized = String(queryOrId).toLowerCase().trim();

  const exact = SAMPLE_BUILDINGS.find(
    (b) =>
      b.id.toLowerCase() === normalized ||
      b.name.toLowerCase().includes(normalized) ||
      b.city.toLowerCase().includes(normalized) ||
      b.address.toLowerCase().includes(normalized)
  );
  if (exact) return exact;

  // Generate deterministic synthetic demo building for custom query
  const hash = normalized.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const template = SAMPLE_BUILDINGS[hash % SAMPLE_BUILDINGS.length];
  const scaleFactor = 0.8 + ((hash % 45) / 100);
  const totalAreaSqm = Math.round(template.roof.totalAreaSqm * scaleFactor);
  const usableAreaSqm = Math.round(totalAreaSqm * 0.77);
  const recommendedCapacityKw = Number((template.solar.recommendedCapacityKw * scaleFactor).toFixed(1));
  const estimatedAnnualKwh = Math.round(recommendedCapacityKw * template.solar.specificYieldKwhPerKw);

  const lat = geoMatch ? geoMatch.lat : template.coordinates.lat;
  const lng = geoMatch ? geoMatch.lng : template.coordinates.lng;
  const halfLat = 0.00024;
  const halfLng = 0.00032;

  return {
    ...template,
    id: `bld-custom-${hash}`,
    name: queryOrId.trim().length > 3 ? `${queryOrId.trim()} Facility` : template.name,
    address: geoMatch?.displayName?.split(',').slice(0, 2).join(', ') || queryOrId.trim(),
    city: geoMatch
      ? geoMatch.displayName.split(',').slice(-2).join(', ').trim()
      : 'Custom Search (Demo Profile)',
    coordinates: { lat, lng },
    analysisStatus: 'Verified',
    analyzedAt: 'Just now (Live Geocode + Demo Telemetry)',
    roof: {
      ...template.roof,
      totalAreaSqm,
      usableAreaSqm,
      polygon: [
        [lat + halfLat, lng - halfLng],
        [lat + halfLat, lng + halfLng],
        [lat - halfLat, lng + halfLng],
        [lat - halfLat, lng - halfLng],
      ],
      dimensions: {
        ...template.roof.dimensions,
        widthM: Math.round(template.roof.dimensions.widthM * Math.sqrt(scaleFactor)),
        depthM: Math.round(template.roof.dimensions.depthM * Math.sqrt(scaleFactor)),
      },
    },
    solar: {
      ...template.solar,
      recommendedCapacityKw,
      estimatedPanelCount: Math.round((recommendedCapacityKw * 1000) / 450),
      estimatedAnnualKwh,
      co2OffsetTonsYr: Number(((estimatedAnnualKwh * 0.41) / 1000).toFixed(1)),
      monthlyGeneration: template.solar.monthlyGeneration.map((m) => ({
        ...m,
        kwh: Math.round(m.kwh * scaleFactor),
        consumptionKwh: Math.round(m.consumptionKwh * scaleFactor),
      })),
    },
    financialDefaults: {
      ...template.financialDefaults,
      systemCapacityKw: recommendedCapacityKw,
      annualConsumptionKwh: Math.round(template.financialDefaults.annualConsumptionKwh * scaleFactor),
    },
  };
}

/**
 * Analyze a building by address, coordinates, or building ID.
 */
export async function analyzeBuilding(payload) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.post('/api/v1/analyze-building', payload);
    return response.data;
  }
  await simulateDelay(350);
  const query = typeof payload === 'string' ? payload : payload?.query || payload?.buildingId;
  const normalized = String(query || '').toLowerCase().trim();
  const isPreset = SAMPLE_BUILDINGS.some(
    (b) =>
      b.id.toLowerCase() === normalized ||
      b.name.toLowerCase().includes(normalized) ||
      b.city.toLowerCase().includes(normalized) ||
      b.address.toLowerCase().includes(normalized)
  );
  const geoMatch = !isPreset && normalized.length >= 2 ? await geocodeAddress(query) : null;
  const building = resolveMockBuilding(query, geoMatch);
  return {
    source: geoMatch ? 'osm-geocode-demo' : 'demo-mock',
    building,
  };
}

/**
 * Fetch rooftop segmentation & obstacle geometry for a building.
 */
export async function getRooftopData(buildingId) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.get(`/api/v1/rooftop/${buildingId}`);
    return response.data;
  }
  await simulateDelay(250);
  const building = resolveMockBuilding(buildingId);
  return {
    source: 'demo-mock',
    buildingId: building.id,
    roof: building.roof,
    coordinates: building.coordinates,
  };
}

/**
 * Fetch solar irradiance and potential metrics for a building.
 */
export async function getSolarPotential(buildingId) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.get(`/api/v1/solar-potential/${buildingId}`);
    return response.data;
  }
  await simulateDelay(250);
  const building = resolveMockBuilding(buildingId);
  return {
    source: 'demo-mock',
    buildingId: building.id,
    solar: building.solar,
  };
}

/**
 * Compute or fetch optimized solar panel layout configuration.
 */
export async function getPanelLayout(buildingId, config = {}) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.post(`/api/v1/panel-layout/${buildingId}`, config);
    return response.data;
  }
  await simulateDelay(180);
  const building = resolveMockBuilding(buildingId);
  return {
    source: 'demo-mock',
    ...calculatePanelLayout({
      roofWidthM: building.roof.dimensions.widthM,
      roofDepthM: building.roof.dimensions.depthM,
      obstacles: building.roof.obstacles,
      specificYieldKwhPerKw: building.solar.specificYieldKwhPerKw,
      panelEfficiencyPct: building.solar.panelEfficiencyPct,
      ...config,
    }),
  };
}

/**
 * Calculate 25-year financial ROI from financial assumptions.
 */
export async function calculateROI(params) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.post('/api/v1/calculate-roi', params);
    return response.data;
  }
  await simulateDelay(150);
  return {
    source: 'demo-mock',
    ...calculateFinancialROI(params),
  };
}

/**
 * Retrieve energy production and consumption telemetry series.
 */
export async function getEnergyAnalytics(buildingId) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.get(`/api/v1/energy-analytics/${buildingId}`);
    return response.data;
  }
  await simulateDelay(240);
  const building = resolveMockBuilding(buildingId);
  return {
    source: 'demo-mock',
    monthlyGeneration: building.solar.monthlyGeneration,
    dailyGenerationProfile: building.solar.dailyGenerationProfile,
    estimatedAnnualKwh: building.solar.estimatedAnnualKwh,
    co2OffsetTonsYr: building.solar.co2OffsetTonsYr,
  };
}

/**
 * Generate structured report payload for PDF/print export.
 */
export async function generateReport(buildingId, roiSnapshot) {
  if (!USE_MOCK_DATA) {
    const response = await apiClient.post(`/api/v1/reports/${buildingId}`, roiSnapshot);
    return response.data;
  }
  await simulateDelay(350);
  const building = resolveMockBuilding(buildingId);
  const roi = roiSnapshot || calculateFinancialROI(building.financialDefaults);
  return {
    source: 'demo-mock',
    reportId: `SOL-${building.id.slice(-4).toUpperCase()}-${new Date().getFullYear()}`,
    generatedAt: new Date().toISOString(),
    building,
    roi,
  };
}
