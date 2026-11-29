import React, { Suspense, lazy, useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { getHealth } from './api/client';
import useObservabilityEvents from './hooks/useObservabilityEvents';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import LoadingSpinner from './components/LoadingSpinner';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Executions = lazy(() => import('./pages/Executions'));
const Datasets = lazy(() => import('./pages/Datasets'));
const Dependencies = lazy(() => import('./pages/Dependencies'));
const Forecasts = lazy(() => import('./pages/Forecasts'));
const Simulation = lazy(() => import('./pages/Simulation'));

export default function App() {
  const [isHealthy, setIsHealthy] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Phase D: Targeted Invalidation Triggers
  const [globalTrigger, setGlobalTrigger] = useState(0);
  const [inventoryTrigger, setInventoryTrigger] = useState(0);
  const [executionsTrigger, setExecutionsTrigger] = useState(0);
  const [datasetsTrigger, setDatasetsTrigger] = useState(0);
  const [dependenciesTrigger, setDependenciesTrigger] = useState(0);
  const [simulationTrigger, setSimulationTrigger] = useState(0);

  // Coalesce global refresh across all domains
  const triggerAll = useCallback(() => {
    setGlobalTrigger((c) => c + 1);
    setInventoryTrigger((c) => c + 1);
    setExecutionsTrigger((c) => c + 1);
    setDatasetsTrigger((c) => c + 1);
    setDependenciesTrigger((c) => c + 1);
    setSimulationTrigger((c) => c + 1);
    setLastUpdated(new Date().toLocaleTimeString());
  }, []);

  // Health check only (used on initial mount so child fetches at trigger=0 are not aborted)
  const checkHealthOnly = useCallback(async () => {
    try {
      const res = await getHealth();
      setIsHealthy(res?.status === 'healthy' && res?.database === 'connected');
      setLastUpdated(new Date().toLocaleTimeString());
    } catch {
      setIsHealthy(false);
    }
  }, []);

  // Health check & trigger update
  const checkHealthAndTrigger = useCallback(async () => {
    try {
      setRefreshing(true);
      const res = await getHealth();
      setIsHealthy(res?.status === 'healthy' && res?.database === 'connected');
      triggerAll();
    } catch {
      setIsHealthy(false);
    } finally {
      setRefreshing(false);
    }
  }, [triggerAll]);

  // Debounced targeted event dispatcher to coalesce rapid SSE bursts
  const pendingTargetsRef = useRef(new Set());
  const debounceTimerRef = useRef(null);

  const dispatchTargetedEvents = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      const targets = new Set(pendingTargetsRef.current);
      pendingTargetsRef.current.clear();

      if (targets.has('ALL') || targets.size === 0) {
        triggerAll();
        return;
      }

      setLastUpdated(new Date().toLocaleTimeString());
      if (targets.has('INVENTORY')) setInventoryTrigger((c) => c + 1);
      if (targets.has('EXECUTIONS')) setExecutionsTrigger((c) => c + 1);
      if (targets.has('DATASETS')) setDatasetsTrigger((c) => c + 1);
      if (targets.has('DEPENDENCIES')) setDependenciesTrigger((c) => c + 1);
      if (targets.has('SIMULATION')) setSimulationTrigger((c) => c + 1);
    }, 2000); // 2s debounce to prevent rapid re-rendering during stream bursts
  }, [triggerAll]);

  const handleIncomingEvent = useCallback((payload) => {
    if (!payload) return;
    const eventType = payload.event_type || '';
    const entity = (payload.entity || '').toUpperCase();

    if (
      eventType === 'INVENTORY_REORDER_STATE_CHANGED' ||
      eventType === 'DELIVERY_COMPLETED' ||
      entity === 'INVENTORY'
    ) {
      pendingTargetsRef.current.add('INVENTORY');
    } else if (
      eventType === 'OPERATIONAL_ORDER_INGESTED' ||
      entity === 'OPERATIONAL_ORDERS'
    ) {
      pendingTargetsRef.current.add('DATASETS');
      pendingTargetsRef.current.add('EXECUTIONS');
    } else if (
      eventType === 'OPERATIONAL_FEATURES_GENERATED' ||
      entity === 'FEATURE_STORE'
    ) {
      pendingTargetsRef.current.add('DATASETS');
      pendingTargetsRef.current.add('EXECUTIONS');
    } else if (
      eventType === 'OPERATIONAL_FORECAST_GENERATED' ||
      entity === 'FORECASTING'
    ) {
      pendingTargetsRef.current.add('DATASETS');
      pendingTargetsRef.current.add('EXECUTIONS');
      pendingTargetsRef.current.add('ALL');
    } else if (
      eventType === 'PIPELINE_STATUS_CHANGED' ||
      entity === 'PIPELINE'
    ) {
      pendingTargetsRef.current.add('EXECUTIONS');
    } else if (
      eventType === 'DATASET_READINESS_CHANGED' ||
      entity === 'DATASET'
    ) {
      pendingTargetsRef.current.add('DATASETS');
      pendingTargetsRef.current.add('SIMULATION');
    } else if (
      eventType === 'RULE_DECISION_EVALUATED' ||
      entity === 'RULE'
    ) {
      pendingTargetsRef.current.add('DEPENDENCIES');
      pendingTargetsRef.current.add('EXECUTIONS');
    } else if (
      eventType === 'SIMULATION_STATUS_CHANGED' ||
      entity === 'SIMULATION'
    ) {
      pendingTargetsRef.current.add('SIMULATION');
      pendingTargetsRef.current.add('DATASETS');
    } else if (
      eventType === 'REST_SNAPSHOT_REQUIRED'
    ) {
      pendingTargetsRef.current.add('ALL');
    } else {
      pendingTargetsRef.current.add('ALL');
    }

    dispatchTargetedEvents();
  }, [dispatchTargetedEvents]);

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // SSE Live State Synchronization hook
  const { connectionStatus: sseStatus, activeAlerts, latestEvent, events: sseEvents } = useObservabilityEvents({
    onEvent: handleIncomingEvent,
    onSnapshotRequired: () => {
      // Re-sync full REST snapshot
      checkHealthAndTrigger();
    }
  });

  // Initial check on mount (update health badge without bumping triggers & aborting initial fetches)
  useEffect(() => {
    checkHealthOnly();
  }, [checkHealthOnly]);

  // Periodic Auto-refresh interval (15 seconds fallback when not triggered by SSE)
  useEffect(() => {
    if (!autoRefresh) return;

    const intervalId = setInterval(() => {
      checkHealthAndTrigger();
    }, 15000);

    return () => clearInterval(intervalId);
  }, [autoRefresh, checkHealthAndTrigger]);

  const toggleAutoRefresh = () => {
    setAutoRefresh((prev) => !prev);
  };

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
        {/* Global Top Navbar */}
        <Navbar
          isHealthy={isHealthy}
          autoRefresh={autoRefresh}
          toggleAutoRefresh={toggleAutoRefresh}
          lastUpdated={lastUpdated}
          onManualRefresh={checkHealthAndTrigger}
          refreshing={refreshing}
          toggleSidebar={() => setSidebarOpen((prev) => !prev)}
          sseStatus={sseStatus}
        />

        {/* Main Layout Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Navigation */}
          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          {/* Main View Container */}
          <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8 bg-background">
            <div className="max-w-[1400px] mx-auto space-y-6">
              {/* Real-time Gateway Alert Banner */}
              {activeAlerts && activeAlerts.length > 0 && (
                <div className="space-y-2">
                  {activeAlerts.map((alert, idx) => (
                    <div
                      key={alert.event_id || idx}
                      className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-foreground flex items-start justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="h-2.5 w-2.5 rounded-full bg-destructive shrink-0" />
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-wider text-destructive">
                            {alert.entity} — {alert.severity} Incident
                          </div>
                          <div className="text-sm font-medium text-foreground mt-0.5">
                            {alert.data?.message || 'Payment success rate degraded below operational threshold.'}
                          </div>
                          <div className="text-xs text-muted-foreground font-mono mt-1">
                            Success Rate: {alert.data?.success_rate ? `${(alert.data.success_rate * 100).toFixed(1)}%` : 'Degraded'} | Event ID: {alert.event_id}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <Suspense fallback={<LoadingSpinner message="Loading workspace module..." />}>
                <Routes>
                  <Route
                    path="/"
                    element={
                      <Dashboard
                        refreshTrigger={globalTrigger}
                        inventoryTrigger={inventoryTrigger}
                        executionsTrigger={executionsTrigger}
                        sseStatus={sseStatus}
                        sseEvents={sseEvents}
                        latestEvent={latestEvent}
                      />
                    }
                  />
                  <Route
                    path="/inventory"
                    element={
                      <Dashboard
                        defaultTab="inventory"
                        refreshTrigger={inventoryTrigger}
                        inventoryTrigger={inventoryTrigger}
                        executionsTrigger={executionsTrigger}
                        sseStatus={sseStatus}
                        sseEvents={sseEvents}
                        latestEvent={latestEvent}
                      />
                    }
                  />
                  <Route path="/executions" element={<Executions refreshTrigger={executionsTrigger} />} />
                  <Route path="/datasets" element={<Datasets refreshTrigger={datasetsTrigger} />} />
                  <Route path="/dependencies" element={<Dependencies refreshTrigger={dependenciesTrigger} />} />
                  <Route path="/forecasts" element={<Forecasts refreshTrigger={globalTrigger} />} />
                  <Route
                    path="/simulation"
                    element={
                      <Simulation
                        refreshTrigger={simulationTrigger}
                        sseStatus={sseStatus}
                        sseEvents={sseEvents}
                        latestEvent={latestEvent}
                      />
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </div>
          </main>
        </div>

      </div>
    </BrowserRouter>
  );
}
