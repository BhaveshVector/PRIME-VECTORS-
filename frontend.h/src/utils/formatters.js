/**
 * Formatting helpers for SOLARSCOPE telemetry, energy, and financial metrics.
 */

export function formatCurrency(value, { decimals = 0, compact = false } = {}) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '$0';
  }
  const num = Number(value);
  if (compact && Math.abs(num) >= 1000000) {
    return `$${(num / 1000000).toFixed(2)}M`;
  }
  if (compact && Math.abs(num) >= 100000) {
    return `$${(num / 1000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatNumber(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0';
  }
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number(value));
}

export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '0%';
  }
  return `${Number(value).toFixed(decimals)}%`;
}

export function formatEnergy(kwh) {
  const num = Number(kwh) || 0;
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(2)} GWh`;
  }
  if (num >= 10000) {
    return `${(num / 1000).toFixed(1)} MWh`;
  }
  return `${formatNumber(num, 0)} kWh`;
}

export function formatCoords(lat, lng) {
  if (lat === undefined || lng === undefined) return '—';
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}
