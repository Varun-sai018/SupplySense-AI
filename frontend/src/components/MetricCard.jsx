import React from 'react';

export default function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'sky',
  badge,
}) {
  const colorMap = {
    sky: 'text-primary bg-primary/8',
    emerald: 'text-emerald-700 bg-emerald-50',
    rose: 'text-destructive bg-destructive/10',
    amber: 'text-amber-700 bg-amber-50',
    indigo: 'text-primary bg-primary/8',
    purple: 'text-violet-700 bg-violet-50',
  };

  const iconStyle = colorMap[color] || colorMap.sky;

  return (
    <div className="bg-card border border-border rounded-lg p-4 transition-colors hover:border-foreground/20">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        {Icon && (
          <div className={`p-1.5 rounded-md ${iconStyle}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {value !== undefined && value !== null ? value : '—'}
        </span>
        {badge && (
          <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
            {badge}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-muted-foreground truncate">{subtitle}</p>
      )}
    </div>
  );
}
