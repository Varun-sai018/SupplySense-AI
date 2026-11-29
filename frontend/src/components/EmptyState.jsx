import React from 'react';
import { Database } from 'lucide-react';

export default function EmptyState({ 
  icon: Icon = Database, 
  title = 'No records found', 
  description = 'No operational data is currently available for this view.' 
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center rounded-lg border border-dashed border-border bg-muted/30">
      <div className="p-2.5 bg-card rounded-lg text-muted-foreground mb-3 border border-border">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground max-w-sm">{description}</p>
    </div>
  );
}
