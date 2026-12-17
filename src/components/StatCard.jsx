import React from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

export function StatCard({
  title,
  value,
  unit,
  description,
  icon: Icon,
  trend,
  trendPositive = true,
  accent = 'amber',
}) {
  const accentStyles = {
    amber: 'text-solar-amber bg-solar-amber/10 border-solar-amber/20',
    blue: 'text-solar-blue bg-solar-blue/10 border-solar-blue/20',
    success: 'text-solar-success bg-solar-success/10 border-solar-success/20',
    warning: 'text-solar-warning bg-solar-warning/10 border-solar-warning/20',
  };

  return (
    <div className="group relative overflow-hidden rounded-xl border border-solar-border bg-solar-card p-5 shadow-panel transition duration-200 hover:border-slate-400/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-solar-muted">
            {title}
          </p>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold tracking-tight text-solar-text tabular-nums xl:text-[26px]">
              {value}
            </span>
            {unit && (
              <span className="text-xs font-medium text-solar-muted">{unit}</span>
            )}
          </div>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
              accentStyles[accent] || accentStyles.amber
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-solar-border/70 pt-3">
        <p className="truncate text-xs text-solar-muted">{description}</p>
        {trend && (
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium ${
              trendPositive
                ? 'bg-solar-success/10 text-solar-success'
                : 'bg-solar-warning/10 text-solar-warning'
            }`}
          >
            {trendPositive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

export default StatCard;
