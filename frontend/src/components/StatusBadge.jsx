import React from 'react';

/**
 * Semantic status badge for pipeline executions, datasets, and health states.
 * Centralizes all semantic status colors across the application.
 */
export default function StatusBadge({ status, size = 'md' }) {
  if (!status) return null;

  const normalized = String(status).toUpperCase();

  let style = 'bg-muted text-muted-foreground border-border';
  let dotColor = 'bg-muted-foreground';

  if (['COMPLETED', 'READY', 'TRIGGER', 'HEALTHY', 'CONNECTED', 'DELIVERED', 'ONLINE', 'IN_STOCK', 'OPTIMAL'].includes(normalized)) {
    style = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    dotColor = 'bg-emerald-600';
  } else if (['RUNNING', 'WAITING', 'DISPATCHED', 'IN_TRANSIT'].includes(normalized)) {
    style = 'bg-primary/10 text-primary border-primary/20';
    dotColor = 'bg-primary';
  } else if (['BLOCK', 'RETRYING', 'CONFIRMED', 'LOW_STOCK', 'DEGRADED'].includes(normalized)) {
    style = 'bg-amber-50 text-amber-800 border-amber-200';
    dotColor = 'bg-amber-500';
  } else if (['FAILED', 'UNHEALTHY', 'DISCONNECTED', 'ERROR', 'CANCELLED', 'OFFLINE', 'OUT_OF_STOCK'].includes(normalized)) {
    style = 'bg-destructive/10 text-destructive border-destructive/20';
    dotColor = 'bg-destructive';
  }

  const sizeClasses = size === 'sm' 
    ? 'px-2 py-0.5 text-[11px] font-medium' 
    : 'px-2.5 py-0.5 text-xs font-medium';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border ${sizeClasses} ${style}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span>{normalized}</span>
    </span>
  );
}
