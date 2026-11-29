import React, { useEffect, useState } from 'react';
import { X, Clock, PlayCircle, CheckCircle2, AlertTriangle, Layers, FileCode2, Cpu, RefreshCw, AlertCircle } from 'lucide-react';
import { getExecution } from '../api/client';
import StatusBadge from './StatusBadge';
import ConditionBadge from './ConditionBadge';
import LoadingSpinner from './LoadingSpinner';

export default function ExecutionModal({ executionId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    if (!executionId) return;

    setLoading(true);
    setError(null);

    getExecution(executionId)
      .then((res) => {
        if (isMounted) setData(res);
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.response?.data?.detail || 'Failed to load execution telemetry');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [executionId]);

  if (!executionId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-muted/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div 
        className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-primary">
              <PlayCircle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-foreground">Execution #{executionId}</h2>
                {data && <StatusBadge status={data.status} size="sm" />}
                {data && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wide border ${
                      data.pipeline_name?.startsWith('SIM-')
                        ? 'bg-amber-500/10 text-amber-700 border-amber-500/20'
                        : 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                    }`}
                  >
                    {data.pipeline_name?.startsWith('SIM-') ? 'SIMULATED' : 'OPERATIONAL'}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {data?.pipeline_name || 'Pipeline Execution Telemetry Audit'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 space-y-6">
          {loading && <LoadingSpinner message="Auditing execution telemetry & artifacts..." />}

          {error && (
            <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-destructive flex items-start gap-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-destructive" />
              <div>
                <h4 className="text-sm font-semibold">Execution Audit Failed</h4>
                <p className="text-xs text-destructive mt-1">{error}</p>
              </div>
            </div>
          )}

          {data && !loading && (
            <>
              {/* Simulation Transparency Disclaimer */}
              {data.pipeline_name?.startsWith('SIM-') && (
                <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-800 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-700" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-bold text-amber-700 uppercase tracking-wider block mb-0.5">
                      Simulated Pipeline Execution Notice
                    </span>
                    This execution evaluated event-conditioned dependency rules in an isolated synthetic simulation harness. It did <strong className="text-foreground underline">not</strong> trigger actual Apache Airflow DAGs, execute ML training/XGBoost inference pipelines, or mutate operational database tables.
                  </div>
                </div>
              )}

              {/* Core Execution Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-card p-3.5 rounded-xl border border-border">
                  <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">Duration</span>
                  <span className="text-base font-bold text-foreground mt-1 block">
                    {data.duration_seconds !== null ? (data.duration_seconds === 0 ? '< 1s' : `${data.duration_seconds}s`) : '—'}
                  </span>
                </div>
                <div className="bg-card p-3.5 rounded-xl border border-border">
                  <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">Retries</span>
                  <span className="text-base font-bold text-foreground mt-1 block">
                    {data.retry_count} / {data.max_retries}
                  </span>
                </div>
                <div className="bg-card p-3.5 rounded-xl border border-border">
                  <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">Trigger Event</span>
                  <span className="text-base font-bold text-primary mt-1 block">
                    {data.triggering_event_id ? `#${data.triggering_event_id}` : 'None'}
                  </span>
                </div>
                <div className="bg-card p-3.5 rounded-xl border border-border">
                  <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider block">Decision ID</span>
                  <span className="text-base font-bold text-primary mt-1 block">
                    {data.decision_id ? `#${data.decision_id}` : '—'}
                  </span>
                </div>
              </div>

              {/* Timing Metadata */}
              <div className="bg-card border border-border rounded-xl p-4 text-xs space-y-2">
                <div className="flex justify-between items-center text-foreground/85">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" /> Started At:
                  </span>
                  <span className="font-mono text-foreground">{data.started_at || '—'}</span>
                </div>
                <div className="flex justify-between items-center text-foreground/85">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-muted-foreground" /> Completed At:
                  </span>
                  <span className="font-mono text-foreground">{data.completed_at || '—'}</span>
                </div>
                {data.next_retry_at && (
                  <div className="flex justify-between items-center text-amber-700">
                    <span className="text-amber-700 flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5" /> Next Retry Scheduled:
                    </span>
                    <span className="font-mono">{data.next_retry_at}</span>
                  </div>
                )}
                {data.retry_error_type && (
                  <div className="flex justify-between items-center text-destructive">
                    <span className="text-destructive flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> Error Classification:
                    </span>
                    <span className="font-mono font-semibold">{data.retry_error_type}</span>
                  </div>
                )}
                {data.error_message && (
                  <div className="mt-2 pt-2 border-t border-border">
                    <span className="text-destructive font-semibold block mb-1">Failure Trace / Message:</span>
                    <pre className="p-2.5 bg-muted/40 rounded-lg text-destructive text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                      {data.error_message}
                    </pre>
                  </div>
                )}
              </div>

              {/* Section 1: Triggering Dependency Decision */}
              {data.decision && (
                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-primary" />
                      <h3 className="text-sm font-semibold text-foreground">Dependency Engine Evaluation</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <ConditionBadge condition={data.decision.condition_type} />
                      <StatusBadge status={data.decision.decision} size="sm" />
                    </div>
                  </div>
                  <div className="bg-card rounded-lg p-3 border border-border text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Condition Rule:</span>
                      <span className="font-semibold text-foreground">{data.decision.condition_type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Satisfied Dependencies:</span>
                      <span className="font-semibold text-foreground">
                        {data.decision.ready_count} / {data.decision.total_required} READY
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Evaluation Reason:</span>
                      <span className="font-semibold text-primary">{data.decision.reason}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Section 2: Machine Learning Forecast Telemetry */}
              {data.forecast && (
                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Cpu className="w-4 h-4 text-emerald-700" />
                    <h3 className="text-sm font-semibold text-foreground">Demand Forecast Results</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    <div className="bg-card p-2.5 rounded-lg border border-border">
                      <span className="text-muted-foreground block">Model Engine</span>
                      <span className="font-semibold text-foreground mt-0.5 block">
                        {data.forecast.model_name} ({data.forecast.model_version})
                      </span>
                    </div>
                    <div className="bg-card p-2.5 rounded-lg border border-border">
                      <span className="text-muted-foreground block">Forecast Rows</span>
                      <span className="font-semibold text-foreground mt-0.5 block">{data.forecast.row_count}</span>
                    </div>
                    <div className="bg-card p-2.5 rounded-lg border border-border">
                      <span className="text-muted-foreground block">Categories</span>
                      <span className="font-semibold text-foreground mt-0.5 block">{data.forecast.category_count}</span>
                    </div>
                    <div className="bg-card p-2.5 rounded-lg border border-border">
                      <span className="text-muted-foreground block">Horizon Start</span>
                      <span className="font-semibold text-foreground mt-0.5 block font-mono">{data.forecast.min_forecast_week || '—'}</span>
                    </div>
                    <div className="bg-card p-2.5 rounded-lg border border-border">
                      <span className="text-muted-foreground block">Horizon End</span>
                      <span className="font-semibold text-foreground mt-0.5 block font-mono">{data.forecast.max_forecast_week || '—'}</span>
                    </div>
                    <div className="bg-card p-2.5 rounded-lg border border-border">
                      <span className="text-muted-foreground block">Avg Demand</span>
                      <span className="font-semibold text-emerald-700 mt-0.5 block">
                        {data.forecast.avg_predicted_demand !== null ? data.forecast.avg_predicted_demand : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Section 2b: Model Benchmark Comparison (Naive Baseline vs XGBoost) */}
              {data.model_comparison && (
                <div className="bg-card border border-border rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-primary" />
                      <h3 className="text-sm font-semibold text-foreground">Model Comparison Metrics</h3>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wide bg-sky-500/10 text-primary border border-sky-500/20">
                      HISTORICAL BENCHMARK
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground mb-3">
                    Side-by-side empirical performance of the 1-step rolling Naive Baseline vs. trained XGBoost Regressor from this run's isolated <code className="font-mono text-foreground/85">model_comparison.json</code> artifact.
                  </p>

                  <div className="space-y-4">
                    {/* Validation Split Table */}
                    {data.model_comparison.validation && (
                      <div className="overflow-x-auto rounded-lg border border-border bg-card">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-border text-muted-foreground text-left bg-card">
                              <th className="py-2 px-3 font-semibold">Validation Metric</th>
                              <th className="py-2 px-3 text-right font-semibold">Naive Baseline</th>
                              <th className="py-2 px-3 text-right font-semibold">XGBoost Regressor</th>
                              <th className="py-2 px-3 text-right font-semibold">Advantage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border font-mono">
                            <tr>
                              <td className="py-2 px-3 font-sans text-foreground/85">MAE (Mean Absolute Error)</td>
                              <td className="py-2 px-3 text-right text-emerald-700 font-semibold">{data.model_comparison.validation.naive_baseline.mae}</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.validation.xgboost.mae}</td>
                              <td className="py-2 px-3 text-right font-sans text-[11px] text-emerald-700">Baseline lower</td>
                            </tr>
                            <tr>
                              <td className="py-2 px-3 font-sans text-foreground/85">RMSE (Root Mean Squared Error)</td>
                              <td className="py-2 px-3 text-right text-emerald-700 font-semibold">{data.model_comparison.validation.naive_baseline.rmse}</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.validation.xgboost.rmse}</td>
                              <td className="py-2 px-3 text-right font-sans text-[11px] text-emerald-700">Baseline lower</td>
                            </tr>
                            <tr>
                              <td className="py-2 px-3 font-sans text-foreground/85">R² (Variance Explained)</td>
                              <td className="py-2 px-3 text-right text-emerald-700 font-semibold">{data.model_comparison.validation.naive_baseline.r2}</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.validation.xgboost.r2}</td>
                              <td className="py-2 px-3 text-right font-sans text-[11px] text-emerald-700">Baseline higher</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Test Split Table */}
                    {data.model_comparison.test && (
                      <div className="overflow-x-auto rounded-lg border border-border bg-card">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-border text-muted-foreground text-left bg-card">
                              <th className="py-2 px-3 font-semibold">Test Holdout Metric (14 Weeks)</th>
                              <th className="py-2 px-3 text-right font-semibold">Naive Baseline</th>
                              <th className="py-2 px-3 text-right font-semibold">XGBoost Regressor</th>
                              <th className="py-2 px-3 text-right font-semibold">Advantage</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border font-mono">
                            <tr>
                              <td className="py-2 px-3 font-sans text-foreground/85">MAE (Mean Absolute Error)</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.test.naive_baseline.mae}</td>
                              <td className="py-2 px-3 text-right text-emerald-700 font-semibold">{data.model_comparison.test.xgboost.mae}</td>
                              <td className="py-2 px-3 text-right font-sans text-[11px] text-emerald-700">XGBoost lower (~2%)</td>
                            </tr>
                            <tr>
                              <td className="py-2 px-3 font-sans text-foreground/85">RMSE (Root Mean Squared Error)</td>
                              <td className="py-2 px-3 text-right text-emerald-700 font-semibold">{data.model_comparison.test.naive_baseline.rmse}</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.test.xgboost.rmse}</td>
                              <td className="py-2 px-3 text-right font-sans text-[11px] text-emerald-700">Baseline lower</td>
                            </tr>
                            <tr>
                              <td className="py-2 px-3 font-sans text-foreground/85">R² (Variance Explained)</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.test.naive_baseline.r2}</td>
                              <td className="py-2 px-3 text-right text-foreground/85">{data.model_comparison.test.xgboost.r2}</td>
                              <td className="py-2 px-3 text-right font-sans text-[11px] text-muted-foreground">Comparable (~0.83)</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Metric Guide Note */}
                    <div className="p-3 bg-muted/40 rounded-lg border border-border text-[11px] text-muted-foreground space-y-1">
                      <p><span className="text-foreground/85 font-semibold">Metric Guide:</span> Lower MAE/RMSE indicates smaller demand error. Higher R² indicates better fit (1.0 = perfect).</p>
                      <p><span className="text-foreground/85 font-semibold">Empirical Finding:</span> The Naive Baseline (predicting week T from week T-1) achieves lower error on the Validation split. XGBoost edges out baseline on Test MAE by ~1.95%, but baseline retains lower RMSE, showing the importance of honest benchmarking.</p>
                    </div>
                  </div>
                </div>
              )}


              {/* Section 3: Scoped Execution Artifacts */}
              <div className="bg-card border border-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-primary" />
                    <h3 className="text-sm font-semibold text-foreground">Execution-Scoped Artifacts</h3>
                  </div>
                  {data.artifacts?.exists ? (
                    <span className="text-xs text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Isolated on Disk
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground bg-card border border-border px-2 py-0.5 rounded-md">
                      Not Preserved
                    </span>
                  )}
                </div>

                <div className="text-xs text-muted-foreground space-y-2">
                  <p className="font-mono text-[11px] bg-muted/40 p-2 rounded-lg border border-border text-foreground/85 break-all">
                    {data.output_location || 'ml/results/executions/' + executionId}
                  </p>

                  {data.artifacts?.scoped_files?.length > 0 ? (
                    <div className="mt-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block mb-2">
                        Preserved Execution Artifacts ({data.artifacts.scoped_files.length} files):
                      </span>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 font-mono text-xs">
                        {data.artifacts.scoped_files.map((file, idx) => (
                          <li key={idx} className="flex items-center gap-2 bg-card px-2.5 py-1.5 rounded-md border border-border text-foreground/85">
                            <span className="text-sky-500">📄</span>
                            <span className="truncate">{file}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground italic mt-2">
                      No discrete artifact files recorded in scoped directory.
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-border bg-card flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-card text-foreground hover:bg-muted border border-border transition-colors"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
}
