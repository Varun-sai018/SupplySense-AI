import React from 'react';

/**
 * Condition badge for ALL / ANY / QUORUM dependency condition types.
 */
export default function ConditionBadge({ condition }) {
  if (!condition) return null;

  const normalized = String(condition).toUpperCase();

  let style = 'bg-muted text-muted-foreground border-border';
  let desc = '';

  if (normalized === 'ALL') {
    style = 'bg-primary/10 text-primary border-primary/20';
    desc = 'All dependencies required';
  } else if (normalized === 'ANY') {
    style = 'bg-violet-50 text-violet-700 border-violet-200';
    desc = 'Any 1 dependency required';
  } else if (normalized === 'QUORUM') {
    style = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    desc = 'Quorum threshold required';
  }

  return (
    <span 
      title={desc}
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold tracking-wide border ${style}`}
    >
      {normalized}
    </span>
  );
}
