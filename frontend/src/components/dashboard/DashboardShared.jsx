import React from 'react';
import { AlertCircle, Info, RefreshCw } from 'lucide-react';

export const PROVENANCE_COLORS = {
  HISTORICAL:  { bg: 'bg-sky-500/10',     text: 'text-primary',     border: 'border-sky-500/20' },
  LIVE:        { bg: 'bg-emerald-500/10', text: 'text-emerald-700', border: 'border-emerald-500/20' },
  OPERATIONAL: { bg: 'bg-emerald-500/10', text: 'text-emerald-700', border: 'border-emerald-500/20' },
  STREAM:      { bg: 'bg-cyan-500/10',    text: 'text-cyan-700',    border: 'border-cyan-500/20' },
  UNAVAILABLE: { bg: 'bg-slate-500/10',   text: 'text-muted-foreground', border: 'border-border' },
};

export const PAYMENT_METHOD_COLORS = {
  credit_card: '#2563eb',
  boleto: '#059669',
  voucher: '#d97706',
  debit_card: '#7c3aed',
  not_defined: '#64748b',
};

export function ProvenanceBadge({ label, tooltip }) {
  const c = PROVENANCE_COLORS[label] || PROVENANCE_COLORS.LIVE;
  return (
    <span
      className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide border ${c.bg} ${c.text} ${c.border}`}
      title={tooltip}
    >
      {label}
    </span>
  );
}

export function ProvenanceLegendBanner() {
  return (
    <div className="bg-card border border-border rounded-xl p-3 text-xs flex flex-wrap items-center gap-4 text-foreground/85">
      <span className="font-bold text-muted-foreground uppercase tracking-wider text-[11px] flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5 text-primary" /> Data Provenance Classification:
      </span>
      <div className="flex items-center gap-1.5">
        <ProvenanceBadge label="OPERATIONAL" />
        <span className="text-[11px] text-muted-foreground">Live operational orders &amp; feature store</span>
      </div>
      <div className="flex items-center gap-1.5">
        <ProvenanceBadge label="HISTORICAL" />
        <span className="text-[11px] text-muted-foreground">Part 1 Olist training split (79,885 orders)</span>
      </div>
      <div className="flex items-center gap-1.5">
        <ProvenanceBadge label="LIVE" />
        <span className="text-[11px] text-muted-foreground">Part 2 Real Olist stream simulation (19,556 orders)</span>
      </div>
    </div>
  );
}

export function TabErrorState({ domain, error, onRetry }) {
  return (
    <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-destructive flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-destructive" />
        <div>
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">{domain} Telemetry Unavailable</h3>
          <p className="text-xs text-destructive/80 mt-1">{error || 'Unable to retrieve telemetry from backend.'}</p>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-3.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-destructive border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap self-end sm:self-auto cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry Request
        </button>
      )}
    </div>
  );
}
