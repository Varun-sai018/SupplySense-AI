import React from 'react';
import { RefreshCw, Menu } from 'lucide-react';

export default function Navbar({ 
  isHealthy, 
  autoRefresh, 
  toggleAutoRefresh, 
  lastUpdated, 
  onManualRefresh, 
  refreshing,
  toggleSidebar,
  sseStatus
}) {
  return (
    <header className="sticky top-0 z-40 h-14 bg-card border-b border-border px-4 lg:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
            S
          </div>
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-sm font-semibold text-foreground tracking-tight">
              SupplySense
            </h1>
            <span className="hidden sm:inline text-xs text-muted-foreground">
              Pipeline Operations &amp; Forecasting
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {sseStatus && (
          <div
            className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-muted text-muted-foreground border border-border"
            title="Event stream connection state"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
              sseStatus === 'CONNECTED' || sseStatus === 'LIVE'
                ? 'bg-emerald-600'
                : sseStatus === 'CONNECTING'
                ? 'bg-primary'
                : sseStatus === 'RECONNECTING'
                ? 'bg-amber-500'
                : 'bg-muted-foreground'
              }`}
            />
            <span className="font-mono text-[11px]">Stream: {sseStatus.toLowerCase()}</span>
          </div>
        )}

        <div 
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
            isHealthy 
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
              : 'bg-amber-50 text-amber-800 border-amber-200'
          }`}
          title={isHealthy ? 'API & database connected' : 'Backend unreachable — live telemetry paused until API reconnects'}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isHealthy ? 'bg-emerald-600' : 'bg-amber-500'}`} />
          <span className="hidden sm:inline">{isHealthy ? 'API Connected' : 'Backend Offline'}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-muted/60 border border-border rounded-md px-2 py-1">
          <button
            onClick={toggleAutoRefresh}
            className={`text-xs font-medium px-2 py-0.5 rounded transition-colors cursor-pointer ${
              autoRefresh 
                ? 'bg-card text-foreground shadow-xs border border-border' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            title="Toggle automatic telemetry refresh"
          >
            Auto {autoRefresh ? 'On' : 'Off'}
          </button>

          {lastUpdated && (
            <span className="text-[11px] text-muted-foreground font-mono hidden xl:inline px-1">
              {lastUpdated}
            </span>
          )}

          <button
            onClick={onManualRefresh}
            disabled={refreshing}
            className={`p-1 text-muted-foreground hover:text-foreground hover:bg-card rounded transition-colors cursor-pointer ${
              refreshing ? 'animate-spin text-primary' : ''
            }`}
            title="Refresh now"
            aria-label="Refresh telemetry"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
