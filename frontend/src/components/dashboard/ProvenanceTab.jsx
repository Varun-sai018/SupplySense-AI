import React from 'react';
import LoadingSpinner from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import { ProvenanceBadge, TabErrorState } from './DashboardShared';

export default function ProvenanceTab({ items, loading, error, onRetry }) {
  if (loading && (!items || items.length === 0)) return <LoadingSpinner message="Loading data provenance catalog..." />;
  if (error && (!items || items.length === 0)) return <TabErrorState domain="Data Provenance" error={error} onRetry={onRetry} />;
  if (!items || items.length === 0) return <EmptyState title="No provenance data" description="Catalog unavailable." />;

  return (
    <div className="space-y-6">
      {/* Scope Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-muted border border-border rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary uppercase tracking-wide">Historical Dataset</span>
            <ProvenanceBadge label="HISTORICAL" />
          </div>
          <p className="text-sm font-semibold text-foreground">Part 1 Training Data</p>
          <p className="text-xs text-muted-foreground font-mono">Date Range: 2016-09 → 2018-05-28</p>
          <p className="text-[11px] text-muted-foreground pt-1">79,885 orders and 90,587 order items in native MySQL used for XGBoost training.</p>
        </div>

        <div className="bg-muted border border-border rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide">Streaming Simulation</span>
            <ProvenanceBadge label="LIVE" />
          </div>
          <p className="text-sm font-semibold text-foreground">Part 2 Real Olist Stream</p>
          <p className="text-xs text-muted-foreground font-mono">Kafka Topic: [dataset-events]</p>
          <p className="text-[11px] text-muted-foreground pt-1">19,556 orders streamed in chronological batches to feed Dependency Engine.</p>
        </div>

        <div className="bg-muted border border-border rounded-xl p-4 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-violet-700 uppercase tracking-wide">Forecast Holdout</span>
            <ProvenanceBadge label="HISTORICAL" />
          </div>
          <p className="text-sm font-semibold text-foreground">ML Demand Test Split</p>
          <p className="text-xs text-muted-foreground font-mono">Horizon: 2018-05-28 → 2018-08-27</p>
          <p className="text-[11px] text-muted-foreground pt-1">14 calendar weeks, 770 test evaluation rows evaluated across active product categories.</p>
        </div>
      </div>

      {/* Full Catalog Table */}
      <div className="bg-muted border border-border rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-border">
          <div>
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Data Quality &amp; Provenance Transparency Catalog
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Comprehensive mapping of all authoritative datasets to their source of truth in MySQL.
            </p>
          </div>
          <span className="text-xs font-mono text-muted-foreground">{items.length} Registered Domains</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-card text-muted-foreground uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-3 text-left">Category</th>
                <th className="py-2.5 px-3 text-left">Metric</th>
                <th className="py-2.5 px-3 text-left">Classification</th>
                <th className="py-2.5 px-3 text-left">Source Table / Origin</th>
                <th className="py-2.5 px-3 text-left">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((row, i) => (
                <tr key={i} className="hover:bg-muted/40 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-foreground/85 whitespace-nowrap">{row.category}</td>
                  <td className="py-2.5 px-3 text-foreground font-medium">{row.metric}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap"><ProvenanceBadge label={row.classification} /></td>
                  <td className="py-2.5 px-3 font-mono text-muted-foreground text-[11px]">{row.source}</td>
                  <td className="py-2.5 px-3 text-muted-foreground max-w-sm">{row.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
