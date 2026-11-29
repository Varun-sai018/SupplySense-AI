import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  CheckCircle2,
  XCircle,
  Percent,
  Database,
  Clock,
  Cpu,
  PlayCircle,
  Layers,
  Scale,
  Zap,
  GitBranch,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import MetricCard from '../MetricCard';
import StatusBadge from '../StatusBadge';
import EmptyState from '../EmptyState';
import { ProvenanceBadge, ProvenanceLegendBanner } from './DashboardShared';

export default function OverviewTab({ summary, recentExecs, onSelectExec }) {
  const execCounts = summary?.executions || {};
  const datasets = summary?.datasets || {};
  const latestExec = summary?.latest_execution;
  const latestForecast = summary?.latest_forecast;

  const totalExecs = execCounts.total || 0;
  const completedExecs = execCounts.completed || 0;
  const failedExecs = execCounts.failed || 0;
  const runningExecs = execCounts.running || 0;

  const pieData = [
    { name: 'Completed', value: completedExecs, color: '#059669' },
    { name: 'Failed',    value: failedExecs,    color: '#e11d48' },
    { name: 'Running',   value: runningExecs,   color: '#2563eb' },
  ].filter(d => d.value > 0);

  // Give sub-second (<1s) runs a visible 0.25s bar height while preserving exact label in tooltip
  const durationData = [...recentExecs].reverse().map(e => {
    const raw = e.duration_seconds !== null && e.duration_seconds !== undefined ? Number(e.duration_seconds) : null;
    return {
      id: `#${e.execution_id}`,
      duration: raw === null ? 0 : (raw === 0 ? 0.25 : raw),
      actualDuration: raw,
      pipelineName: e.pipeline_name || 'Pipeline',
      status: e.status,
    };
  });

  // Compute latency strictly from observed metrics with no synthetic constant fallback
  const recentDurations = recentExecs
    .filter(e => e.duration_seconds !== null && e.duration_seconds !== undefined && e.duration_seconds >= 0 && e.duration_seconds < 3600)
    .map(e => Number(e.duration_seconds));

  const avgLatencySeconds = recentDurations.length > 0
    ? recentDurations.reduce((a, b) => a + b, 0) / recentDurations.length
    : (summary?.average_duration_seconds !== null && summary?.average_duration_seconds !== undefined
        ? Number(summary.average_duration_seconds)
        : null);

  const avgLatencyLabel = avgLatencySeconds === null
    ? '—'
    : (avgLatencySeconds > 0 && avgLatencySeconds < 1 ? '< 1s' : `${Math.round(avgLatencySeconds)}s`);

  return (
    <div className="space-y-6">
      {/* 1. ARCHITECTURE FLOW STRIP */}
      <div className="bg-card border border-sky-200 rounded-xl p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <GitBranch className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
            Platform Architecture &amp; End-to-End Orchestration Flow
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/30">
            AUTONOMOUS PIPELINE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-card border border-border relative">
            <div className="text-[10px] font-mono font-bold text-primary uppercase">1. Ingestion Stream</div>
            <div className="text-xs font-bold text-foreground mt-1">Real Olist Stream (Part 2)</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              19,556 orders streamed in chronological batches to Kafka topic <code className="text-primary font-mono">dataset-events</code>.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-card border border-border relative">
            <div className="text-[10px] font-mono font-bold text-primary uppercase">2. Dependency Engine</div>
            <div className="text-xs font-bold text-foreground mt-1">Multi-Table Synchronization</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Evaluates condition rules: <strong className="text-foreground">ALL</strong> (Triad), <strong className="text-foreground">QUORUM</strong> (3/4 State Hubs), and <strong className="text-foreground">ANY</strong> (Payment Rails).
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-card border border-border relative">
            <div className="text-[10px] font-mono font-bold text-emerald-700 uppercase">3. Pipeline Runner</div>
            <div className="text-xs font-bold text-foreground mt-1">Automated Execution</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Dispatches execution handlers upon condition satisfaction with SQL idempotency &amp; cycle reset.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-card border border-border relative">
            <div className="text-[10px] font-mono font-bold text-violet-700 uppercase">4. ML Inference</div>
            <div className="text-xs font-bold text-foreground mt-1">XGBoost Demand Forecasting</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Generates weekly item-level demand forecasts across active product categories with live holdout &amp; validation benchmarks.
            </p>
          </div>
        </div>
      </div>

      {/* Global Data Provenance Legend */}
      <ProvenanceLegendBanner />

      {/* 2. TOP METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard title="Total Runs"     value={totalExecs}                            subtitle={`${completedExecs} successful runs`} icon={Activity}     color="sky" />
        <MetricCard title="Completed"      value={completedExecs}                        subtitle="Pipeline execution success"                       icon={CheckCircle2} color="emerald" />
        <MetricCard title="Failed"         value={failedExecs}                           subtitle={`${execCounts.retrying || 0} currently retrying`} icon={XCircle}      color="rose" />
        <MetricCard title="Success Rate"   value={`${summary?.success_rate ?? 0}%`}      subtitle={`Failure: ${summary?.failure_rate ?? 0}%`}        icon={Percent}      color="indigo" />
        <MetricCard title="Datasets Ready" value={`${datasets.ready ?? 0} / ${datasets.total ?? 0}`} subtitle="Real-time synchronization"  icon={Database}     color="purple" />
        <MetricCard
          title="Avg Duration"
          value={avgLatencyLabel}
          subtitle={recentDurations.length > 0 ? `Mean of last ${recentDurations.length} runs` : 'From observability summary'}
          icon={Clock}
          color="amber"
        />
      </div>

      {/* 3. LATEST PIPELINE & MODEL EXECUTION HIGHLIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Latest Pipeline Execution */}
        <div className="bg-muted border border-border rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <PlayCircle className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Latest Pipeline Execution</h3>
              </div>
              {latestExec && <StatusBadge status={latestExec.status} size="sm" />}
            </div>
            {latestExec ? (
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Execution Identifier</span>
                  <button onClick={() => onSelectExec(latestExec.execution_id)} className="font-mono font-bold text-primary hover:underline cursor-pointer">
                    #{latestExec.execution_id}
                  </button>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Pipeline Name</span>
                  <span className="font-semibold text-foreground">{latestExec.pipeline_name}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-semibold text-foreground">
                    {latestExec.duration_seconds !== null && latestExec.duration_seconds !== undefined
                      ? (latestExec.duration_seconds === 0 ? '< 1 second' : `${latestExec.duration_seconds} seconds`)
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Started Timestamp</span>
                  <span className="font-mono text-foreground/85">{latestExec.started_at || '—'}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Completed Timestamp</span>
                  <span className="font-mono text-foreground/85">{latestExec.completed_at || '—'}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Primary Artifact</span>
                  <span className="font-mono text-[11px] text-muted-foreground truncate max-w-[240px]">{latestExec.output_location || '—'}</span>
                </div>
              </div>
            ) : <p className="mt-6 text-xs text-muted-foreground italic">No execution recorded yet.</p>}
          </div>
          {latestExec && (
            <div className="mt-4 pt-3 border-t border-border flex justify-end">
              <button onClick={() => onSelectExec(latestExec.execution_id)} className="text-xs font-semibold text-primary hover:text-primary flex items-center gap-1 cursor-pointer">
                <span>Inspect Telemetry &amp; Artifacts</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Latest ML Forecast Model */}
        <div className="bg-muted border border-border rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-700" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Latest ML Forecast Model</h3>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-md font-semibold bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                {latestForecast ? `${latestForecast.model_name || 'XGBoost'}` : 'Unavailable'}
              </span>
            </div>
            {latestForecast ? (
              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Model Engine</span>
                  <span className="font-semibold text-foreground">{latestForecast.model_name} <span className="text-muted-foreground font-mono">({latestForecast.model_version || '—'})</span></span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Forecast Predictions</span>
                  <span className="font-semibold text-emerald-700">{latestForecast.row_count ?? 0} rows</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Category Coverage</span>
                  <span className="font-semibold text-foreground">{latestForecast.category_count ?? 0} product categories</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Forecast Horizon</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-foreground/85">
                      {latestForecast.min_forecast_week && latestForecast.max_forecast_week
                        ? `${latestForecast.min_forecast_week} → ${latestForecast.max_forecast_week}`
                        : '—'}
                    </span>
                    <ProvenanceBadge label="HISTORICAL" />
                  </div>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Average Predicted Demand</span>
                  <span className="font-mono font-bold text-emerald-700">
                    {latestForecast.avg_predicted_demand !== null && latestForecast.avg_predicted_demand !== undefined
                      ? `${latestForecast.avg_predicted_demand} units/week`
                      : '—'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-muted-foreground">Generated Timestamp</span>
                  <span className="font-mono text-foreground/85">{latestForecast.created_at || '—'}</span>
                </div>
              </div>
            ) : <p className="mt-6 text-xs text-muted-foreground italic">No forecast generated yet.</p>}
          </div>
          {latestForecast?.execution_id && (
            <div className="mt-4 pt-3 border-t border-border flex justify-end">
              <button onClick={() => onSelectExec(latestForecast.execution_id)} className="text-xs font-semibold text-emerald-700 hover:text-emerald-700 flex items-center gap-1 cursor-pointer">
                <span>Inspect Forecast Execution #{latestForecast.execution_id}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4. OPERATIONAL CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-muted border border-border rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-border mb-2">
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Execution Lifecycle Distribution</h3>
              <p className="text-xs text-muted-foreground">Ratio of Completed vs Failed executions.</p>
            </div>
            <ProvenanceBadge label="OPERATIONAL" />
          </div>

          <div className="h-48">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} paddingAngle={4} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '12px' }}
                    itemStyle={{ color: '#0f172a' }}
                    formatter={(v, name) => [
                      `${Number(v).toLocaleString()} runs (${totalExecs > 0 ? ((Number(v) / totalExecs) * 100).toFixed(1) : '0.0'}%)`,
                      name
                    ]}
                  />
                  <Legend verticalAlign="bottom" height={32} iconType="circle" formatter={(val) => <span className="text-xs text-foreground/85">{val}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyState title="No execution data" description="Executions will appear here after triggering." />}
          </div>

          {/* Exact numeric callout strip so rare failures (<1%) remain clearly visible */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border text-center font-mono text-[11px]">
            <div className="bg-card rounded-lg px-2 py-1 border border-border">
              <div className="text-muted-foreground font-sans text-[10px]">Completed</div>
              <div className="font-bold text-emerald-700">{completedExecs.toLocaleString()}</div>
            </div>
            <div className="bg-card rounded-lg px-2 py-1 border border-border">
              <div className="text-muted-foreground font-sans text-[10px]">Failed</div>
              <div className="font-bold text-rose-700">{failedExecs.toLocaleString()}</div>
            </div>
            <div className="bg-card rounded-lg px-2 py-1 border border-border">
              <div className="text-muted-foreground font-sans text-[10px]">Success %</div>
              <div className="font-bold text-primary">{summary?.success_rate ?? 0}%</div>
            </div>
          </div>
        </div>

        <div className="bg-muted border border-border rounded-2xl p-5 lg:col-span-2">
          <div className="flex items-center justify-between pb-2 border-b border-border mb-2">
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Pipeline Execution Latency (seconds)</h3>
              <p className="text-xs text-muted-foreground">Elapsed runtime for recent operational executions (&lt; 1s runs shown at 0.25s floor).</p>
            </div>
            <ProvenanceBadge label="OPERATIONAL" />
          </div>
          <div className="h-56">
            {durationData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={durationData} margin={{ top: 10, right: 15, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                  <XAxis
                    dataKey="id"
                    tick={{ fill: '#475569', fontSize: 10 }}
                    stroke="#e2e8f0"
                    interval={durationData.length > 20 ? Math.ceil(durationData.length / 12) : 0}
                    minTickGap={15}
                    label={{ value: 'Execution ID', position: 'insideBottom', fill: '#475569', fontSize: 10, dy: 15 }}
                  />
                  <YAxis
                    tick={{ fill: '#475569', fontSize: 11 }}
                    stroke="#e2e8f0"
                    label={{ value: 'Duration (s)', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, dy: 40 }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '12px' }}
                    itemStyle={{ color: '#2563eb' }}
                    formatter={(_v, _name, item) => {
                      const raw = item?.payload?.actualDuration;
                      const durStr = raw === null ? '—' : (raw === 0 ? '< 1s (sub-second)' : `${raw}s`);
                      return [`${durStr} • ${item?.payload?.pipelineName} (${item?.payload?.status})`, 'Latency'];
                    }}
                    labelFormatter={(lbl) => `Execution ${lbl}`}
                  />
                  <Bar dataKey="duration" fill="#0284c7" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState title="No latency data" description="Executions will appear here after triggering." />}
          </div>
        </div>
      </div>

      {/* 5. CORE ARCHITECTURAL DEEP-DIVE PANELS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Panel 1: Multi-Table Dependency Engine */}
        <div className="bg-muted border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-foreground/20 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Dependency Engine Conditions</h3>
              </div>
              <ProvenanceBadge label="OPERATIONAL" />
            </div>

            <p className="text-xs text-foreground/85 leading-relaxed">
              Dynamically intercepts upstream data events to evaluate synchronization rules before executing pipelines:
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-primary">Condition ALL (Triad)</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-sky-500/10 text-primary">Olist Core</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Requires synchrony of Orders + Items + Payments before training demand models.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-violet-700">Condition QUORUM (3 of 4)</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/10 text-violet-700">Regional Dispatch</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Requires 3 of 4 regional state hubs (SP, RJ, MG, RS) to tolerate logistics delays.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-700">Condition ANY (Fast-Path)</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-700">Payment Rails</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Triggers immediately upon arrival of Boleto, Credit Card, or Voucher settlements.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-border flex justify-end">
            <Link
              to="/dependencies"
              className="text-xs font-semibold text-primary hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Inspect Dependency Engine</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Panel 2: Chronological Split Methodology */}
        <div className="bg-muted border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-foreground/20 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Olist Chronological Split</h3>
              </div>
              <ProvenanceBadge label="HISTORICAL" />
            </div>

            <p className="text-xs text-foreground/85 leading-relaxed">
              Real Brazilian E-Commerce data (99,441 orders) split strictly on temporal boundaries at <code className="text-primary font-mono">2018-05-28</code>:
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-card border border-border">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Part 1 (Historical Training)</span>
                  <span className="font-mono font-bold text-primary">79,885 orders</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">Used to train chronological XGBoost demand forecasting models.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Part 2 (Streaming Simulation)</span>
                  <span className="font-mono font-bold text-emerald-700">19,556 orders</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">Streamed in batches to simulate live e-commerce transactions.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Test Evaluation Holdout</span>
                  <span className="font-mono font-bold text-violet-700">14 weeks</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-1">770 test evaluation rows evaluated across active product categories.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-border flex justify-end">
            <Link
              to="/datasets"
              className="text-xs font-semibold text-primary hover:text-primary flex items-center gap-1 cursor-pointer"
            >
              <span>Inspect Live Datasets Stream</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Panel 3: Automated Chained Ingestion & Forecasting */}
        <div className="bg-muted border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-foreground/20 transition-all">
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-700" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Chained Operational Ingestion</h3>
              </div>
              <ProvenanceBadge label="LIVE" />
            </div>

            <p className="text-xs text-foreground/85 leading-relaxed">
              Demonstrates automatic end-to-end cascading execution across multiple dependency stages:
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Stage 1: POS Order Ingestion</span>
                  <span className="text-[10px] font-mono text-amber-700">Trigger</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Store transactions ingested into <code className="text-foreground/85 font-mono">operational_orders</code>.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Stage 2: Feature Engineering</span>
                  <span className="text-[10px] font-mono text-primary">Lag 7</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Computes rolling 7-day demand and lag indicators for all active SKUs.</p>
              </div>

              <div className="p-2.5 rounded-xl bg-card border border-border space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-foreground">Stage 3: Forward XGBoost Forecast</span>
                  <span className="text-[10px] font-mono text-emerald-700">ML Forecast</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Generates forward 1-to-4 week demand forecast into database.</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-border flex justify-end">
            <Link
              to="/executions"
              className="text-xs font-semibold text-amber-700 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
            >
              <span>Inspect Pipeline Executions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
