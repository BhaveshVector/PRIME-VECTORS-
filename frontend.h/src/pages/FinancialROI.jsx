import React from 'react';
import {
  AlertCircle,
  Calculator,
  Clock,
  DollarSign,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useSolar } from '../context/SolarContext';
import SolarChart from '../components/SolarChart';
import { formatCurrency, formatNumber } from '../utils/formatters';

export function FinancialROI() {
  const {
    activeBuilding,
    roiParams,
    roiResult,
    updateRoiParams,
    resetRoiParams,
    panelLayout,
  } = useSolar();

  const investmentVsSavingsData = [
    {
      period: 'Initial Net CapEx',
      Investment: roiResult.netInvestment,
      Savings: 0,
    },
    {
      period: 'Year 5 Cumul.',
      Investment: roiResult.netInvestment,
      Savings: roiResult.yearlyCashFlow[5]?.cumulativeSavingsOnly || 0,
    },
    {
      period: 'Year 10 Cumul.',
      Investment: roiResult.netInvestment,
      Savings: roiResult.yearlyCashFlow[10]?.cumulativeSavingsOnly || 0,
    },
    {
      period: 'Year 25 Cumul.',
      Investment: roiResult.netInvestment,
      Savings: roiResult.projected25YearSavings,
    },
  ];

  const paybackProgressPct = Math.min(
    100,
    Math.round((roiResult.estimatedPaybackYears / 25) * 100)
  );

  const handleNumberChange = (field) => (e) => {
    const val = parseFloat(e.target.value);
    updateRoiParams({ [field]: Number.isNaN(val) ? 0 : val });
  };

  return (
    <div className="space-y-6">
      {/* Assumptions Disclaimer Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solar-amber/30 bg-solar-amber/5 px-4 py-3 text-xs">
        <div className="flex items-center gap-2.5 text-solar-text">
          <AlertCircle className="h-4 w-4 shrink-0 text-solar-amber" />
          <span>
            <strong>Illustrative Financial Estimates:</strong> Sample tariff, subsidy, and escalation figures are configurable planning assumptions and do not represent official current government or utility rates.
          </span>
        </div>
        <button
          type="button"
          onClick={() => updateRoiParams({ systemCapacityKw: panelLayout.installedCapacityKw })}
          className="rounded-lg border border-solar-amber/40 bg-solar-amber/15 px-3 py-1 font-medium text-solar-amber transition hover:bg-solar-amber/25"
        >
          Sync Layout ({panelLayout.installedCapacityKw} kW)
        </button>
      </div>

      {/* Top Financial Summary KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-solar-border bg-solar-card p-4">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">Net Investment</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-solar-text">
            {formatCurrency(roiResult.netInvestment)}
          </p>
          <p className="mt-1 text-[11px] text-solar-muted">
            After {formatCurrency(roiResult.subsidyAmount)} est. subsidy
          </p>
        </div>

        <div className="rounded-xl border border-solar-border bg-solar-card p-4">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">Net Annual Benefit</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-solar-success">
            {formatCurrency(roiResult.netAnnualBenefit)}
          </p>
          <p className="mt-1 text-[11px] text-solar-muted">
            Year-1 savings + export − O&amp;M
          </p>
        </div>

        <div className="rounded-xl border border-solar-border bg-solar-card p-4">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">Payback Period</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-solar-amber">
            {roiResult.estimatedPaybackYears} yrs
          </p>
          <p className="mt-1 text-[11px] text-solar-muted">Break-even point</p>
        </div>

        <div className="rounded-xl border border-solar-border bg-solar-card p-4">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">25-Yr Savings</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-solar-blue">
            {formatCurrency(roiResult.projected25YearSavings, { compact: true })}
          </p>
          <p className="mt-1 text-[11px] text-solar-muted">
            Net profit: {formatCurrency(roiResult.net25YearProfit, { compact: true })}
          </p>
        </div>

        <div className="rounded-xl border border-solar-border bg-solar-card p-4">
          <p className="text-[11px] uppercase tracking-wider text-solar-muted">25-Yr ROI</p>
          <p className="mt-1.5 font-mono text-xl font-semibold text-solar-success">
            {roiResult.roiPercentage}%
          </p>
          <p className="mt-1 text-[11px] text-solar-muted">
            Est. IRR ~{roiResult.irrApproxPct}%
          </p>
        </div>
      </section>

      {/* Main Split: Inputs + Detailed Ledger & Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: FinTech Calculator Inputs */}
        <div className="space-y-4 xl:col-span-4">
          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <div className="flex items-center justify-between border-b border-solar-border pb-3">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-text">
                  <Calculator className="h-4 w-4 text-solar-amber" />
                  Financial Assumptions
                </h3>
                <p className="text-[11px] text-solar-muted">{activeBuilding.name}</p>
              </div>
              <button
                type="button"
                onClick={resetRoiParams}
                className="inline-flex items-center gap-1 text-xs text-solar-muted hover:text-solar-text"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-medium text-solar-muted">
                  System Capacity (kW)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={roiParams.systemCapacityKw}
                  onChange={handleNumberChange('systemCapacityKw')}
                  className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-medium text-solar-muted">
                  Annual Electricity Consumption (kWh)
                </label>
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={roiParams.annualConsumptionKwh}
                  onChange={handleNumberChange('annualConsumptionKwh')}
                  className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-solar-muted">
                    Grid Tariff ($/kWh)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={roiParams.electricityTariffUsd}
                    onChange={handleNumberChange('electricityTariffUsd')}
                    className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-solar-muted">
                    Export Tariff ($/kWh)
                  </label>
                  <input
                    type="number"
                    step="0.005"
                    min="0"
                    value={roiParams.exportTariffUsd}
                    onChange={handleNumberChange('exportTariffUsd')}
                    className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-medium text-solar-muted">
                    Install Cost ($/kW)
                  </label>
                  <input
                    type="number"
                    step="25"
                    min="100"
                    value={roiParams.installCostPerKwUsd}
                    onChange={handleNumberChange('installCostPerKwUsd')}
                    className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-medium text-solar-muted">
                    Est. Subsidy (%)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    max="80"
                    value={roiParams.subsidyPct}
                    onChange={handleNumberChange('subsidyPct')}
                    className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-medium text-solar-muted">
                  Annual Maintenance Cost ($/yr)
                </label>
                <input
                  type="number"
                  step="50"
                  min="0"
                  value={roiParams.annualMaintenanceUsd}
                  onChange={handleNumberChange('annualMaintenanceUsd')}
                  className="w-full rounded-lg border border-solar-border bg-solar-secondary px-3 py-2 font-mono text-solar-text focus:border-solar-amber/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Calculated Breakdown Ledger */}
          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-text">
              <DollarSign className="h-4 w-4 text-solar-success" />
              Calculated Financial Ledger
            </h3>
            <div className="mt-3 divide-y divide-solar-border/60 text-xs">
              <div className="flex justify-between py-2">
                <span className="text-solar-muted">Total Installation Cost</span>
                <span className="font-mono text-solar-text">
                  {formatCurrency(roiResult.totalInstallCost)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-solar-muted">Subsidy Amount (Est.)</span>
                <span className="font-mono text-solar-blue">
                  − {formatCurrency(roiResult.subsidyAmount)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-solar-muted">Net Investment</span>
                <span className="font-mono font-semibold text-solar-amber">
                  {formatCurrency(roiResult.netInvestment)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-solar-muted">Annual Electricity Savings (Yr 1)</span>
                <span className="font-mono text-solar-success">
                  {formatCurrency(roiResult.annualElectricitySavings)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-solar-muted">Annual Export Credits (Yr 1)</span>
                <span className="font-mono text-solar-blue">
                  {formatCurrency(roiResult.annualExportCredits)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-solar-muted">Annual Maintenance Cost</span>
                <span className="font-mono text-solar-danger">
                  − {formatCurrency(roiResult.annualMaintenanceCost)}
                </span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="font-semibold text-solar-text">Net Annual Benefit</span>
                <span className="font-mono font-semibold text-solar-success">
                  {formatCurrency(roiResult.netAnnualBenefit)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 4 FinTech Visualizations */}
        <div className="space-y-6 xl:col-span-8">
          {/* Payback Period Visualization */}
          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-text">
                  <Clock className="h-4 w-4 text-solar-amber" />
                  Payback Period Horizon (25-Year Asset Life)
                </h3>
                <p className="text-xs text-solar-muted">
                  Break-even reached at{' '}
                  <span className="font-mono font-semibold text-solar-amber">
                    Year {roiResult.estimatedPaybackYears}
                  </span>{' '}
                  leaving{' '}
                  <span className="font-mono text-solar-success">
                    {Math.max(0, 25 - roiResult.estimatedPaybackYears).toFixed(1)} years
                  </span>{' '}
                  of net-positive cash generation
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-solar-success/30 bg-solar-success/10 px-3 py-1 font-mono text-xs text-solar-success">
                <ShieldCheck className="h-3.5 w-3.5" />
                {formatNumber(roiResult.yearOneGenerationKwh)} kWh/yr Yr-1 Yield
              </span>
            </div>

            <div className="mt-4">
              <div className="relative h-4 overflow-hidden rounded-full bg-solar-secondary">
                <div
                  className="h-full bg-gradient-to-r from-solar-danger/70 via-solar-amber to-solar-amber transition-all duration-500"
                  style={{ width: `${paybackProgressPct}%` }}
                />
                <div
                  className="absolute inset-y-0 bg-solar-success/75 transition-all duration-500"
                  style={{ left: `${paybackProgressPct}%`, right: 0 }}
                />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[11px] text-solar-muted">
                <span>Yr 0 (−{formatCurrency(roiResult.netInvestment, { compact: true })})</span>
                <span className="text-solar-amber">
                  Break-Even: Yr {roiResult.estimatedPaybackYears}
                </span>
                <span className="text-solar-success">
                  Yr 25 (+{formatCurrency(roiResult.net25YearProfit, { compact: true })})
                </span>
              </div>
            </div>
          </div>

          {/* Chart 1: Cumulative Cash Flow */}
          <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold text-solar-text">
                  <TrendingUp className="h-4 w-4 text-solar-success" />
                  25-Year Cumulative Cash Flow
                </h3>
                <p className="text-xs text-solar-muted">
                  Net cumulative balance factoring panel degradation (0.5%/yr) &amp; tariff growth (2.5%/yr)
                </p>
              </div>
            </div>
            <SolarChart
              type="area"
              data={roiResult.yearlyCashFlow}
              xKey="label"
              height={260}
              zeroLine
              yFormatter={(v) => formatCurrency(v, { compact: true })}
              series={[
                { key: 'cumulativeCashFlow', label: 'Cumulative Cash Flow', color: '#22C55E' },
              ]}
            />
          </div>

          {/* Charts 2 & 3: Investment vs Savings + Annual Savings */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
              <h3 className="text-sm font-semibold text-solar-text">
                Investment vs. Cumulative Savings
              </h3>
              <p className="mb-3 text-xs text-solar-muted">
                Milestone comparison against net CapEx
              </p>
              <SolarChart
                type="bar"
                data={investmentVsSavingsData}
                xKey="period"
                height={240}
                showLegend
                yFormatter={(v) => formatCurrency(v, { compact: true })}
                series={[
                  { key: 'Investment', label: 'Net CapEx', color: '#F59E0B' },
                  { key: 'Savings', label: 'Cumul. Savings', color: '#38BDF8' },
                ]}
              />
            </div>

            <div className="rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
              <h3 className="text-sm font-semibold text-solar-text">
                Annual Energy Savings Trajectory
              </h3>
              <p className="mb-3 text-xs text-solar-muted">
                Yearly self-consumption &amp; net-metering revenue
              </p>
              <SolarChart
                type="line"
                data={roiResult.yearlyCashFlow.slice(1)}
                xKey="label"
                height={240}
                showLegend
                yFormatter={(v) => formatCurrency(v, { compact: true })}
                series={[
                  { key: 'annualSavings', label: 'Self-Consumption', color: '#F5B942' },
                  { key: 'exportCredits', label: 'Export Credits', color: '#38BDF8' },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FinancialROI;
