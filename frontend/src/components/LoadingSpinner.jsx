import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ message = 'Loading pipeline telemetry...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <Loader2 className="w-6 h-6 text-primary animate-spin mb-2.5" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
