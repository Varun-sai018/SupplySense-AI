import React, { useState, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Square,
  RefreshCw,
  Database,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';
import {
  startOlistReplay,
  pauseOlistReplay,
  resumeOlistReplay,
  stopOlistReplay,
  getOlistReplayStatus,
  previewOlistReplay
} from '../api/client';

export default function OlistReplayControlPanel({ refreshTrigger }) {
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [previewData, setPreviewData] = useState(null);

  // Form options
  const [windowStart, setWindowStart] = useState('2018-W36');
  const [windowEnd, setWindowEnd] = useState('2018-W42');
  const [batchSize, setBatchSize] = useState(25);
  const [intervalSec, setIntervalSec] = useState(5.0);
  const [autoFallback, setAutoFallback] = useState(true);

  const fetchStatus = useCallback(async () => {
    try {
      const data = await getOlistReplayStatus();
      setStatusData(data);
    } catch (err) {
      // non-critical
    }
  }, []);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus, refreshTrigger]);

  // Polling when RUNNING or PAUSED
  useEffect(() => {
    if (statusData?.status === 'RUNNING' || statusData?.status === 'PAUSED') {
      const timer = setInterval(() => {
        fetchStatus();
      }, 1500);
      return () => clearInterval(timer);
    }
  }, [statusData?.status, fetchStatus]);

  const handleStart = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await startOlistReplay({
        window_start: windowStart,
        window_end: windowEnd,
        batch_size: parseInt(batchSize, 10),
        interval_seconds: parseFloat(intervalSec),
        auto_fallback: autoFallback
      });
      setStatusData(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message || 'Failed to start replay');
    } finally {
      setLoading(false);
    }
  };

  const handlePause = async () => {
    setLoading(true);
    try {
      const res = await pauseOlistReplay();
      setStatusData(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResume = async () => {
    setLoading(true);
    try {
      const res = await resumeOlistReplay();
      setStatusData(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStop = async () => {
    setLoading(true);
    try {
      const res = await stopOlistReplay();
      setStatusData(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await previewOlistReplay({
        window_start: windowStart,
        window_end: windowEnd,
        batch_size: parseInt(batchSize, 10),
        auto_fallback: autoFallback
      });
      setPreviewData(res);
    } catch (err) {
      setErrorMsg(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const st = statusData?.status || 'IDLE';
  const progressPct = statusData?.progress_pct || 0;

  const getStatusColor = (s) => {
    switch (s) {
      case 'RUNNING': return 'bg-emerald-500/20 text-emerald-700 border-emerald-500/40';
      case 'PAUSED': return 'bg-amber-500/20 text-amber-700 border-amber-500/40';
      case 'STOPPED': return 'bg-rose-500/20 text-destructive border-rose-500/40';
      case 'COMPLETED': return 'bg-sky-500/20 text-primary border-sky-500/40';
      default: return 'bg-muted text-foreground/85 border-border';
    }
  };

  return (
    <div className="rounded-xl border border-sky-800/40 bg-card p-5 shadow-lg backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/30 text-primary">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-foreground">Olist Historical Order Replay Simulator</h3>
              <span className={`px-2.5 py-0.5 text-xs font-mono font-medium rounded-full border ${getStatusColor(st)}`}>
                {st}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Streams historical orders from <code className="text-primary">Olist/</code> into <code className="text-primary">POST /api/observability/orders</code> with 8-week operational timestamp mapping.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {st === 'IDLE' || st === 'STOPPED' || st === 'COMPLETED' ? (
            <button
              onClick={handleStart}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Start Replay
            </button>
          ) : null}

          {st === 'RUNNING' ? (
            <button
              onClick={handlePause}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-amber-600 hover:bg-amber-500 text-white shadow-sm transition disabled:opacity-50"
            >
              <Pause className="h-3.5 w-3.5 fill-current" />
              Pause
            </button>
          ) : null}

          {st === 'PAUSED' ? (
            <button
              onClick={handleResume}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Resume
            </button>
          ) : null}

          {st === 'RUNNING' || st === 'PAUSED' ? (
            <button
              onClick={handleStop}
              disabled={loading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-rose-600 hover:bg-rose-500 text-white shadow-sm transition disabled:opacity-50"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          ) : null}

          <button
            onClick={fetchStatus}
            disabled={loading}
            title="Refresh status"
            className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg bg-card hover:bg-muted border border-border transition"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-destructive">
          <AlertTriangle className="h-4 w-4 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Progress Bar */}
      <div className="mb-5 space-y-1.5">
        <div className="flex justify-between text-xs text-muted-foreground font-mono">
          <span>Simulation Progress</span>
          <span className="text-foreground font-semibold">{progressPct}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-card border border-border">
          <div
            className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>
      </div>

      {/* 10 Required Simulator Display Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        {/* 1. Total eligible orders */}
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[11px] text-muted-foreground">Total Eligible Orders</div>
          <div className="text-lg font-bold font-mono text-foreground mt-1">
            {statusData?.total_eligible_orders?.toLocaleString() ?? '—'}
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Olist source pool</div>
        </div>

        {/* 2. Processed orders */}
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[11px] text-muted-foreground">Processed Orders</div>
          <div className="text-lg font-bold font-mono text-emerald-700 mt-1">
            {statusData?.processed_orders?.toLocaleString() ?? 0}
          </div>
          <div className="text-[10px] text-emerald-500/70 mt-0.5">Ingested to pipeline</div>
        </div>

        {/* 3. Remaining orders */}
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[11px] text-muted-foreground">Remaining Orders</div>
          <div className="text-lg font-bold font-mono text-amber-700 mt-1">
            {statusData?.remaining_orders?.toLocaleString() ?? '—'}
          </div>
          <div className="text-[10px] text-amber-500/70 mt-0.5">Pending stream</div>
        </div>

        {/* 4. Current batch / total batches */}
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[11px] text-muted-foreground">Current Batch</div>
          <div className="text-lg font-bold font-mono text-primary mt-1">
            {statusData?.current_batch ?? 0} <span className="text-xs text-muted-foreground font-normal">/ {statusData?.total_batches ?? 0}</span>
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">Batch execution</div>
        </div>

        {/* 5. Successful batches */}
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[11px] text-muted-foreground">Successful Batches</div>
          <div className="text-lg font-bold font-mono text-emerald-700 mt-1">
            {statusData?.successful_batches ?? 0}
          </div>
          <div className="text-[10px] text-emerald-500/70 mt-0.5">200 OK / Ingested</div>
        </div>

        {/* 6. Failed batches */}
        <div className="rounded-lg border border-border bg-card p-3">
          <div className="text-[11px] text-muted-foreground">Failed Batches</div>
          <div className="text-lg font-bold font-mono text-destructive mt-1">
            {statusData?.failed_batches ?? 0}
          </div>
          <div className="text-[10px] text-rose-500/70 mt-0.5">Rejections/errors</div>
        </div>
      </div>

      {/* Configuration & Meta Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-muted/40 p-3 border border-border text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5 text-foreground/85">
            <span className="text-muted-foreground">Replay Window:</span>
            <span className="font-mono text-primary">{statusData?.metadata?.window_active || `${windowStart}..${windowEnd}`}</span>
            {statusData?.metadata?.auto_fallback_applied && (
              <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-700 text-[10px] border border-amber-500/30">
                Fallback Active
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-foreground/85">
            <span className="text-muted-foreground">Batch Size:</span>
            <span className="font-mono text-foreground">{statusData?.metadata?.batch_size || batchSize} orders</span>
          </div>
          <div className="flex items-center gap-1.5 text-foreground/85">
            <span className="text-muted-foreground">Interval:</span>
            <span className="font-mono text-foreground">{statusData?.interval_seconds || intervalSec}s</span>
          </div>
          <div className="flex items-center gap-1.5 text-foreground/85">
            <span className="text-muted-foreground">Source:</span>
            <span className="font-mono text-violet-700">SIMULATED</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePreview}
            disabled={loading || st === 'RUNNING'}
            className="px-2.5 py-1 text-[11px] rounded bg-card hover:bg-muted text-foreground/85 border border-border transition"
          >
            Preview Window
          </button>
        </div>
      </div>

      {previewData && (
        <div className="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3 text-xs">
          <div className="flex items-center justify-between font-semibold text-primary mb-2">
            <span>Window Preview Summary</span>
            <button onClick={() => setPreviewData(null)} className="text-muted-foreground hover:text-foreground">×</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-foreground/85 mb-2">
            <div>Window: <span className="font-mono text-sky-800">{previewData.metadata.window_active}</span></div>
            <div>Eligible Orders: <span className="font-mono text-emerald-700">{previewData.metadata.total_eligible_orders.toLocaleString()}</span></div>
            <div>Total Items: <span className="font-mono text-foreground">{previewData.metadata.total_line_items.toLocaleString()}</span></div>
            <div>Batches: <span className="font-mono text-violet-700">{previewData.metadata.total_batches}</span></div>
          </div>
          {previewData.sample_batch?.sample_orders?.length > 0 && (
            <div className="font-mono text-[11px] text-muted-foreground bg-card p-2 rounded border border-border">
              Sample line item: SKU={previewData.sample_batch.sample_orders[0].sku}, Qty={previewData.sample_batch.sample_orders[0].quantity}, Price=R${previewData.sample_batch.sample_orders[0].unit_price}, SimTime={previewData.sample_batch.sample_orders[0].event_time.slice(0, 19)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
