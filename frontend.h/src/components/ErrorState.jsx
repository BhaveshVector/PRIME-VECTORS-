import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorState({
  title = 'Telemetry Unavailable',
  message = 'Unable to load rooftop analysis data. Verify your connection or switch to demo mode.',
  onRetry,
}) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-xl border border-solar-danger/30 bg-solar-card p-8 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-solar-danger/30 bg-solar-danger/10">
        <AlertTriangle className="h-5 w-5 text-solar-danger" />
      </div>
      <h3 className="text-sm font-semibold text-solar-text">{title}</h3>
      <p className="mt-1 max-w-md text-xs text-solar-muted">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-solar-border bg-solar-secondary px-3.5 py-1.5 text-xs font-medium text-solar-text transition hover:border-solar-amber/40 hover:bg-solar-secondary/80"
        >
          <RefreshCw className="h-3.5 w-3.5 text-solar-amber" />
          Retry Analysis
        </button>
      )}
    </div>
  );
}

export default ErrorState;
