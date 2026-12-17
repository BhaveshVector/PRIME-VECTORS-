import React from 'react';
import { ArrowRight, DollarSign, ShieldCheck, TrendingUp } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function ROISummary({ roi, onOpenFinancials }) {
  const rows = [
    {
      label: 'Total Installation CapEx',
      value: formatCurrency(roi.totalInstallCost),
      tone: 'text-solar-text',
    },
    {
      label: 'Est. Subsidy / Incentive Offset',
      value: `- ${formatCurrency(roi.subsidyAmount)}`,
      tone: 'text-solar-blue',
    },
    {
      label: 'Net Initial Investment',
      value: formatCurrency(roi.netInvestment),
      tone: 'text-solar-amber font-semibold',
    },
    {
      label: 'Annual Electricity Savings',
      value: formatCurrency(roi.annualElectricitySavings),
      tone: 'text-solar-success',
    },
    {
      label: 'Net Annual Benefit (after O&M)',
      value: formatCurrency(roi.netAnnualBenefit),
      tone: 'text-solar-success font-semibold',
    },
  ];

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-solar-text">Financial ROI Snapshot</h3>
            <p className="text-xs text-solar-muted">
              25-year FinTech projection (illustrative assumptions)
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-solar-success/25 bg-solar-success/10">
            <TrendingUp className="h-4 w-4 text-solar-success" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl border border-solar-border bg-solar-secondary/60 p-3.5">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-solar-muted">25-Yr ROI</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-solar-success">
              {roi.roiPercentage}%
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-solar-muted">Payback</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-solar-amber">
              {roi.estimatedPaybackYears} yrs
            </p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-solar-muted">25-Yr Net</p>
            <p className="mt-0.5 font-mono text-lg font-semibold text-solar-text">
              {formatCurrency(roi.net25YearProfit, { compact: true })}
            </p>
          </div>
        </div>

        <div className="mt-4 divide-y divide-solar-border/60">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between py-2.5 text-xs">
              <span className="text-solar-muted">{row.label}</span>
              <span className={`font-mono tabular-nums ${row.tone}`}>{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-solar-border/70 pt-3">
        <span className="inline-flex items-center gap-1.5 text-[11px] text-solar-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-solar-blue" />
          Estimated IRR ~{roi.irrApproxPct}%
        </span>
        {onOpenFinancials && (
          <button
            type="button"
            onClick={onOpenFinancials}
            className="inline-flex items-center gap-1 text-xs font-medium text-solar-amber transition hover:text-[#f7c65f]"
          >
            <DollarSign className="h-3.5 w-3.5" />
            Model ROI
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

export default ROISummary;
