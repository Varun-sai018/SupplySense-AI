import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  GitBranch, 
  CheckCircle2, 
  ShieldAlert, 
  Layers, 
  ArrowRight, 
  Info, 
  AlertCircle, 
  Database,
  Sliders,
  Clock,
  Zap,
  Filter,
  ShoppingCart,
  Package,
  CreditCard,
  RefreshCw,
  Check,
  Activity,
  Radio,
  Eye,
  Code2,
  Terminal,
  Copy,
  X,
  Play,
  Pause,
  Box
} from 'lucide-react';
import { getDependencies, getDependencyDecisions, getDependencyEvents, getBusinessRules } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import ConditionBadge from '../components/ConditionBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

// Icon mapping for backend-registered business rules
const RULE_UI_ICONS = {
  rule_a: ShoppingCart,
  rule_b: Package,
  rule_c: CreditCard,
};

// Helper to determine dataset classification badge styling
function getDatasetStyle(datasetName = '') {
  const name = datasetName.toLowerCase();
  if (name.includes('sp') || name.includes('rj') || name.includes('mg') || name.includes('rs')) {
    return {
      category: 'REGIONAL HUB',
      badgeClass: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
      icon: Box
    };
  }
  if (name.includes('boleto') || name.includes('credit') || name.includes('voucher') || name.includes('payment')) {
    return {
      category: 'PAYMENT RAIL',
      badgeClass: 'bg-indigo-500/10 text-primary border-indigo-500/30',
      icon: CreditCard
    };
  }
  if (name.includes('operational')) {
    return {
      category: 'OPERATIONAL',
      badgeClass: 'bg-amber-500/10 text-amber-700 border-amber-500/30',
      icon: Activity
    };
  }
  return {
    category: 'OLIST CORE',
    badgeClass: 'bg-sky-500/10 text-primary border-sky-500/30',
    icon: Database
  };
}

export default function Dependencies({ refreshTrigger }) {
  const [dependencies, setDependencies] = useState([]);
  const [businessRules, setBusinessRules] = useState([]);
  const [rulesLoading, setRulesLoading] = useState(true);
  const [decisions, setDecisions] = useState([]);
  const [events, setEvents] = useState([]);
  const [eventsTotalCount, setEventsTotalCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [decisionsLoading, setDecisionsLoading] = useState(true);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [scopeFilter, setScopeFilter] = useState('OPERATIONAL'); // 'OPERATIONAL' | 'SIMULATED' | 'ALL'
  const [pipelineFilter, setPipelineFilter] = useState('ALL');
  const [decisionFilter, setDecisionFilter] = useState('ALL'); // 'ALL' | 'TRIGGER' | 'BLOCK'
  
  // Events filter
  const [eventDatasetFilter, setEventDatasetFilter] = useState('ALL');
  const [eventStatusFilter, setEventStatusFilter] = useState('ALL');
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Modal inspection
  const [selectedEventModal, setSelectedEventModal] = useState(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const decisionsRef = useRef(null);
  const eventsRef = useRef(null);

  // 1. Fetch pipeline dependencies (only display spinner on initial load to prevent jarring UI flashes)
  useEffect(() => {
    let isMounted = true;
    if (dependencies.length === 0) {
      setLoading(true);
    }

    getDependencies()
      .then((data) => {
        if (isMounted) {
          setDependencies(data || []);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted && dependencies.length === 0) {
          setError(err.response?.data?.detail || err.message || 'Failed to retrieve dependency evaluation states');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  // 1b. Fetch live backend business rule specifications
  useEffect(() => {
    let isMounted = true;
    getBusinessRules()
      .then((rules) => {
        if (isMounted) setBusinessRules(Array.isArray(rules) ? rules : []);
      })
      .catch(() => {
        if (isMounted && businessRules.length === 0) setBusinessRules([]);
      })
      .finally(() => {
        if (isMounted) setRulesLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  // 2. Fetch decisions audit log with scope and pipeline filters (silent background in-place updates)
  useEffect(() => {
    let isMounted = true;
    if (decisions.length === 0) {
      setDecisionsLoading(true);
    }

    const params = {
      limit: 50,
      scope: scopeFilter
    };
    if (pipelineFilter !== 'ALL') {
      params.pipeline_name = pipelineFilter;
    }

    getDependencyDecisions(params)
      .then((data) => {
        if (isMounted) {
          const list = Array.isArray(data) ? data : (data?.items || []);
          setDecisions(list);
        }
      })
      .catch(() => {
        if (isMounted && decisions.length === 0) {
          setDecisions([]);
        }
      })
      .finally(() => {
        if (isMounted) setDecisionsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger, scopeFilter, pipelineFilter]);

  // 3. Fetch incoming events arriving at Dependency Engine (smooth in-place updates)
  const fetchIncomingEvents = (silent = true) => {
    if (!silent && events.length === 0) setEventsLoading(true);

    const params = {
      limit: 20
    };
    if (eventDatasetFilter !== 'ALL') params.dataset_name = eventDatasetFilter;
    if (eventStatusFilter !== 'ALL') params.event_status = eventStatusFilter;

    getDependencyEvents(params)
      .then((data) => {
        const items = data?.items || [];
        setEvents(items);
        setEventsTotalCount(data?.total_count ?? items.length);
      })
      .catch((err) => {
        console.error('Failed to load dependency events:', err);
      })
      .finally(() => {
        if (!silent) setEventsLoading(false);
      });
  };

  useEffect(() => {
    // Only show full spinner on very first mount; subsequent updates update quietly in place
    fetchIncomingEvents(events.length === 0 ? false : true);
  }, [refreshTrigger, eventDatasetFilter, eventStatusFilter]);

  // 4. Live Auto-Polling Interval (calm 6s interval, pauses when inspecting payload modal)
  useEffect(() => {
    if (!autoRefresh || selectedEventModal) return;

    const intervalId = setInterval(() => {
      fetchIncomingEvents(true);
      // Silently re-fetch dependencies & decisions so cards update in real time without flashing
      getDependencies().then((data) => { 
        if (data) {
          setDependencies(data);
          setLoading(false);
        }
      }).catch(() => {});
      const pParams = { limit: 50, scope: scopeFilter };
      if (pipelineFilter !== 'ALL') pParams.pipeline_name = pipelineFilter;
      getDependencyDecisions(pParams).then((data) => {
        if (data) setDecisions(Array.isArray(data) ? data : (data.items || []));
      }).catch(() => {});
    }, 6000);

    return () => clearInterval(intervalId);
  }, [autoRefresh, selectedEventModal, scopeFilter, pipelineFilter, eventDatasetFilter, eventStatusFilter]);

  // Dynamic dropdown filter options populated from backend registry + observed stream
  const datasetOptions = useMemo(() => {
    const names = new Set();
    dependencies.forEach((d) => {
      (d.configured_datasets || []).forEach((ds) => {
        if (ds) names.add(ds);
      });
    });
    events.forEach((ev) => {
      if (ev.dataset_name) names.add(ev.dataset_name);
    });
    return Array.from(names).sort();
  }, [dependencies, events]);

  const pipelineOptions = useMemo(() => {
    const names = new Set();
    dependencies.forEach((d) => {
      if (d.pipeline_name) names.add(d.pipeline_name);
    });
    businessRules.forEach((r) => {
      if (r.target_pipeline) names.add(r.target_pipeline);
    });
    decisions.forEach((d) => {
      if (d.pipeline_name) names.add(d.pipeline_name);
    });
    return Array.from(names).sort();
  }, [dependencies, businessRules, decisions]);

  // Filtered decisions list
  const filteredDecisions = useMemo(() => {
    if (decisionFilter === 'ALL') return decisions;
    return decisions.filter((d) => d.decision === decisionFilter);
  }, [decisions, decisionFilter]);

  // Copy payload helper
  const handleCopyJson = (obj) => {
    navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-2.5">
            <span>Event-Conditioned Dependency Engine</span>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs font-mono font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              LIVE ENGINE ACTIVE
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Intercepting Kafka & CDC event arrivals, evaluating Multi-Table conditions (ALL, QUORUM, ANY), and executing downstream transformations.
          </p>
        </div>

        {/* Live Auto-Refresh Controller */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              autoRefresh 
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 hover:bg-emerald-500/20' 
                : 'bg-card border-border text-muted-foreground hover:text-foreground'
            }`}
            title={autoRefresh ? 'Pause live auto-polling' : 'Enable live auto-polling (every 3.5s)'}
          >
            {autoRefresh ? <Pause className="w-3.5 h-3.5 text-emerald-700" /> : <Play className="w-3.5 h-3.5 text-muted-foreground" />}
            <span>Auto-Refresh: {autoRefresh ? 'ON (3.5s)' : 'PAUSED'}</span>
          </button>

          <button
            onClick={() => fetchIncomingEvents(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-border hover:border-border text-xs font-semibold text-primary hover:text-foreground transition-all cursor-pointer"
            title="Poll immediate event updates"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${eventsLoading ? 'animate-spin' : ''}`} />
            <span>Poll Now</span>
          </button>
        </div>
      </div>

      {/* Core Research Contribution Callout Banner */}
      <div className="bg-gradient-to-r from-sky-50 to-indigo-50 border border-sky-200 rounded-xl p-5">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 bg-sky-500/20 border border-sky-500/30 rounded-xl text-primary flex-shrink-0">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Core Capstone Research Contribution: Event-Conditioned Orchestration
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-foreground/85 leading-relaxed italic">
              "Traditional orchestration systems trigger pipelines on rigid, clock-based schedules (cron), often training ML models on stale or desynchronized data. SupplySense AI dynamically intercepts upstream events and evaluates condition rules (ALL, ANY, QUORUM, AST) to trigger execution only when verified dependencies are satisfied."
            </p>
          </div>
        </div>
      </div>

      {/* Safety & Idempotency Telemetry Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-card border border-border rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-foreground">Idempotency Protection</div>
            <div className="text-[11px] text-muted-foreground">Duplicate event IDs skipped via SQL unique constraint</div>
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-sky-500/10 text-primary border border-sky-500/20">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-foreground">Pipeline Cooldown Enforcement</div>
            <div className="text-[11px] text-muted-foreground">Guarantees safety window between consecutive runs</div>
          </div>
        </div>

        <div className="p-4 bg-card border border-border rounded-xl flex items-center gap-3">
          <div className="p-2 rounded-lg bg-indigo-500/10 text-primary border border-indigo-500/20">
            <RefreshCw className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-foreground">Automated Cycle Reset</div>
            <div className="text-[11px] text-muted-foreground">Datasets atomically reset to WAITING upon TRIGGER</div>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-destructive flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-destructive" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. REAL-TIME INCOMING EVENTS STREAM (LIVE EVENT BUS) */}
      {/* ========================================================================= */}
      <div ref={eventsRef} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        {/* Stream Header */}
        <div className="px-5 py-4 border-b border-border bg-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-emerald-700 animate-pulse" />
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Live Ingestion Stream & Incoming Events Feed
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-sky-500/10 text-primary border border-sky-500/30">
                KAFKA TOPIC: [dataset-events]
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Events streamed chronologically from real Brazilian E-Commerce data (Part 2 Simulation), arriving at the engine for condition evaluation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Dataset Filter */}
            <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-2.5 py-1 text-xs">
              <Database className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground font-medium">Dataset:</span>
              <select
                value={eventDatasetFilter}
                onChange={(e) => setEventDatasetFilter(e.target.value)}
                className="bg-transparent text-foreground font-semibold focus:outline-none cursor-pointer max-w-[150px] truncate"
              >
                <option value="ALL" className="bg-card text-foreground">All Datasets ({eventsTotalCount})</option>
                {datasetOptions.map((ds) => (
                  <option key={ds} value={ds} className="bg-card text-foreground">
                    {ds}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-2.5 py-1 text-xs">
              <Filter className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground font-medium">Status:</span>
              <select
                value={eventStatusFilter}
                onChange={(e) => setEventStatusFilter(e.target.value)}
                className="bg-transparent text-foreground font-semibold focus:outline-none cursor-pointer"
              >
                <option value="ALL" className="bg-card text-foreground">All Statuses</option>
                <option value="COMPLETED" className="bg-card text-foreground">COMPLETED</option>
                <option value="NEW" className="bg-card text-foreground">NEW (Pending Claim)</option>
                <option value="PROCESSING" className="bg-card text-foreground">PROCESSING</option>
              </select>
            </div>
          </div>
        </div>

        {/* Events Feed Content */}
        {eventsLoading && events.length === 0 ? (
          <div className="p-8">
            <LoadingSpinner message="Connecting to Dependency Engine event stream..." />
          </div>
        ) : events.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No incoming events found"
              description="No recent stream events matching the filter criteria. Backend automatic simulation generates events every ~4 seconds."
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {events.map((evt, idx) => {
              const style = getDatasetStyle(evt.dataset_name);
              const DatasetIcon = style.icon;
              const dec = evt.linked_decision;
              const isTrigger = dec?.decision === 'TRIGGER';
              const isBlock = dec?.decision === 'BLOCK';
              const isLatest = idx === 0;

              return (
                <div 
                  key={evt.event_id}
                  className={`p-4 transition-all hover:bg-slate-750/50 ${
                    isLatest ? 'bg-sky-500/[0.03]' : 'bg-transparent'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
                    {/* Left: Event ID, Dataset Tag, Event Type */}
                    <div className="flex items-start sm:items-center gap-3">
                      <div className="flex flex-col items-center justify-center w-14 py-1.5 rounded-xl bg-card border border-border text-center font-mono flex-shrink-0">
                        <span className="text-[10px] text-muted-foreground uppercase font-semibold">EVENT</span>
                        <span className="text-sm font-black text-primary">#{evt.event_id}</span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border text-xs font-bold ${style.badgeClass}`}>
                            <DatasetIcon className="w-3.5 h-3.5" />
                            <span>{evt.dataset_name}</span>
                          </span>

                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-card border border-border text-foreground/85">
                            {evt.event_type}
                          </span>

                          <span className="text-[10px] font-mono text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3 text-muted-foreground" />
                            <span>{evt.event_time}</span>
                          </span>
                        </div>

                        {/* Realistic Business Summary */}
                        <p className="text-xs text-foreground/85 font-medium leading-relaxed">
                          {evt.realistic_context?.summary || `${evt.rows_changed} rows changed in version v${evt.dataset_version}.`}
                        </p>
                      </div>
                    </div>

                    {/* Middle: Target Pipeline & Condition Rule */}
                    <div className="flex items-center gap-2 bg-card border border-border px-3 py-1.5 rounded-xl text-xs flex-shrink-0">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <ArrowRight className="w-3.5 h-3.5 text-primary" />
                        <span className="font-semibold text-foreground truncate max-w-[200px]">
                          {evt.pipeline_name}
                        </span>
                      </div>
                      <ConditionBadge condition={evt.condition_type} />
                    </div>

                    {/* Right: Decision Evaluation Outcome & Inspect Button */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
                      {dec ? (
                        <div className="text-right">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                            isTrigger
                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700'
                              : 'bg-amber-500/15 border-amber-500/30 text-amber-700'
                          }`}>
                            {isTrigger ? <Check className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                            <span>{dec.decision}: {dec.ready_count}/{dec.total_required} READY</span>
                          </span>
                          <div className="text-[10px] font-mono text-muted-foreground mt-0.5 truncate max-w-[180px]" title={dec.reason}>
                            {dec.reason}
                          </div>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono bg-card border border-border text-muted-foreground">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span>Status: {evt.event_status}</span>
                        </span>
                      )}

                      <button
                        onClick={() => setSelectedEventModal(evt)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card hover:bg-muted border border-border hover:border-border text-xs font-semibold text-primary hover:text-foreground transition-all cursor-pointer"
                        title="Inspect realistic JSON payload & Kafka transport metadata"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Payload</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Stream Footer */}
        <div className="px-5 py-3 border-t border-border bg-card text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-sans">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Displaying <strong>{events.length}</strong> of <strong>{eventsTotalCount}</strong> incoming events in live buffer.</span>
          </div>
          <span className="text-muted-foreground text-[11px] font-mono">
            Directly consumed via MySQL dataset_events &amp; Apache Kafka
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PRIMARY PIPELINE DEPENDENCY EVALUATION (Configured Rules) */}
      {/* ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-bold text-foreground tracking-wide flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>Configured Pipeline Dependencies &amp; Readiness States</span>
          </h3>
          <span className="text-[11px] font-mono text-muted-foreground">
            {dependencies.length} Authoritative Pipelines
          </span>
        </div>

        {loading && dependencies.length === 0 ? (
          <LoadingSpinner message="Evaluating active pipeline dependencies..." />
        ) : dependencies.length === 0 ? (
          <EmptyState title="No dependencies found" description="No pipeline dependency rules configured." />
        ) : (
          <div className="space-y-4">
            {dependencies.map((dep) => {
              const dec = dep.latest_decision;
              const isTrigger = dec?.decision === 'TRIGGER';

              return (
                <div 
                  key={dep.dependency_id}
                  className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:border-border transition-all"
                >
                  {/* Pipeline Title & Condition Rule */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-sky-500/10 border border-sky-500/20 rounded-xl text-primary">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">{dep.pipeline_name}</h3>
                        <p className="text-xs text-muted-foreground font-mono">Dependency ID #{dep.dependency_id}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-xs text-muted-foreground font-medium">Evaluation Rule:</span>
                      <ConditionBadge condition={dep.condition_type} />
                      {dep.required_count && (
                        <span className="text-xs px-2 py-0.5 rounded bg-card border border-border text-foreground/85 font-mono">
                          Threshold: {dep.required_count}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Configured Datasets Visual Flow */}
                  <div className="mt-5">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">
                      Configured Upstream Datasets:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {dep.configured_datasets?.map((dsName, idx) => {
                        const style = getDatasetStyle(dsName);
                        const DIcon = style.icon;
                        return (
                          <div 
                            key={idx}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-card border border-border text-xs text-foreground"
                          >
                            <DIcon className="w-3.5 h-3.5 text-primary" />
                            <span className="font-semibold">{dsName}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Latest Decision Box */}
                  <div className="mt-6">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2.5">
                      Latest Evaluated Decision Audit:
                    </span>

                    {dec ? (
                      <div className={`p-4 rounded-xl border transition-all ${
                        isTrigger 
                          ? 'bg-emerald-500/10 border-emerald-500/30' 
                          : 'bg-amber-500/10 border-amber-500/30'
                      }`}>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5">
                            {isTrigger ? (
                              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-700">
                                <CheckCircle2 className="w-6 h-6" />
                              </div>
                            ) : (
                              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-700">
                                <ShieldAlert className="w-6 h-6" />
                              </div>
                            )}

                            <div>
                              <div className="flex items-center gap-2.5">
                                <span className={`text-base font-black tracking-wide ${
                                  isTrigger ? 'text-emerald-700' : 'text-amber-700'
                                }`}>
                                  DECISION: {dec.decision}
                                </span>
                                <span className="text-xs font-mono px-2 py-0.5 rounded bg-card text-foreground/85">
                                  {dec.ready_count} / {dec.total_required} READY
                                </span>
                              </div>
                              <p className="text-xs font-medium text-foreground/85 mt-1">
                                {dec.reason}
                              </p>
                            </div>
                          </div>

                          <div className="text-right text-[11px] font-mono text-muted-foreground">
                            <div>Evaluated At: {dec.evaluated_at || dec.triggered_at || '—'}</div>
                            <div className="text-muted-foreground">Decision ID: #{dec.decision_id}</div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-card border border-border text-xs text-muted-foreground italic">
                        No decision evaluation has occurred for this pipeline yet.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 3. SPECIALIZED BUSINESS RULES ARCHITECTURE (Rules A, B, C) */}
      {/* ========================================================================= */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <h3 className="text-base font-bold text-foreground tracking-wide flex items-center gap-2">
            <Sliders className="w-5 h-5 text-primary" />
            <span>Configured Specialized Business Rules (AST &amp; Quorum Engines)</span>
          </h3>
          <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider bg-card text-muted-foreground border border-border">
            Engine Architecture Reference
          </span>
        </div>

        <div className="mb-3.5 p-3 rounded-xl bg-card border border-border text-xs text-muted-foreground flex items-start gap-2.5">
          <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-foreground/85">Rule Definition Registry:</span> AST expressions are validated dynamically against incoming CDC and e-commerce streams. Executed actions are recorded in <code className="text-primary font-mono">business_rule_actions</code>.
          </div>
        </div>

        {rulesLoading && businessRules.length === 0 ? (
          <LoadingSpinner message="Loading live rule definitions..." />
        ) : businessRules.length === 0 ? (
          <EmptyState title="No business rules returned" description="Backend rule specification registry is unavailable." />
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {businessRules.map((rule) => {
            const Icon = RULE_UI_ICONS[rule.id] || Zap;
            return (
              <div 
                key={rule.id}
                className="bg-card border border-border rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-border transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="p-2 rounded-xl bg-card border border-border text-primary">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 font-mono">
                        LIVE REGISTRY
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-primary border border-indigo-500/20 font-mono">
                        {rule.condition_type}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-foreground leading-snug">{rule.name}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{rule.evaluation_scope}</p>
                  </div>

                  <div className="p-2.5 bg-card rounded-xl border border-border text-xs font-mono text-foreground/85">
                    <div className="text-[10px] text-muted-foreground uppercase font-sans font-semibold mb-1">AST Condition:</div>
                    <code className="text-emerald-700">{rule.ast_expression}</code>
                  </div>
                </div>

                <div className="pt-3 border-t border-border text-[11px] text-muted-foreground space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
                    <span className="truncate"><strong className="text-foreground/85">Action:</strong> {rule.action}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span>Events:</span>
                    <span className="font-mono text-muted-foreground">{rule.event_topics.join(', ')}</span>
                  </div>
                  <button
                    onClick={() => {
                      setPipelineFilter(rule.target_pipeline);
                      if (scopeFilter === 'SIMULATED') setScopeFilter('OPERATIONAL');
                      decisionsRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full mt-2 inline-flex items-center justify-between px-3 py-1.5 rounded-xl bg-card border border-border text-xs font-semibold text-primary hover:text-primary hover:border-border transition-colors cursor-pointer"
                  >
                    <span>View Evaluated Decisions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 4. DECISION AUDIT TRAIL LOG */}
      {/* ========================================================================= */}
      <div ref={decisionsRef} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-border bg-card flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-emerald-700" />
              <span>Dependency Engine Decision Audit Trail</span>
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Live chronological log of every BLOCK and TRIGGER decision evaluated by the engine with exact reasons.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Scope Filter Dropdown */}
            <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-2.5 py-1 text-xs">
              <Layers className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground font-medium">Scope:</span>
              <select
                value={scopeFilter}
                onChange={(e) => setScopeFilter(e.target.value)}
                className="bg-transparent text-foreground font-semibold focus:outline-none cursor-pointer"
              >
                <option value="OPERATIONAL" className="bg-card text-foreground">Operational</option>
                <option value="SIMULATED" className="bg-card text-foreground">Simulated</option>
                <option value="ALL" className="bg-card text-foreground">All (Unfiltered)</option>
              </select>
            </div>

            {/* Pipeline Filter Dropdown */}
            <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-2.5 py-1 text-xs">
              <Filter className="w-3.5 h-3.5 text-primary" />
              <span className="text-muted-foreground font-medium">Pipeline:</span>
              <select
                value={pipelineFilter}
                onChange={(e) => setPipelineFilter(e.target.value)}
                className="bg-transparent text-foreground font-semibold focus:outline-none cursor-pointer max-w-[170px] truncate"
              >
                <option value="ALL" className="bg-card text-foreground">All Pipelines &amp; Rules</option>
                {pipelineOptions.map((pname) => (
                  <option key={pname} value={pname} className="bg-card text-foreground">
                    {pname}
                  </option>
                ))}
              </select>
            </div>

            {/* Active Pipeline Filter Badge if filtered */}
            {pipelineFilter !== 'ALL' && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-500/10 border border-sky-500/30 text-primary text-xs font-medium">
                <span className="truncate max-w-[200px]">Filtered: <strong className="text-foreground">{pipelineFilter}</strong></span>
                <button 
                  onClick={() => setPipelineFilter('ALL')}
                  className="hover:text-foreground ml-1 p-0.5 rounded cursor-pointer text-muted-foreground hover:text-foreground"
                  title="Clear pipeline filter"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Decision Status Filter Tabs */}
            <div className="flex items-center gap-1.5 bg-card p-1 rounded-xl border border-border">
              <button
                onClick={() => setDecisionFilter('ALL')}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  decisionFilter === 'ALL'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                All ({decisions.length})
              </button>
              <button
                onClick={() => setDecisionFilter('TRIGGER')}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  decisionFilter === 'TRIGGER'
                    ? 'bg-emerald-500/20 text-emerald-700 border border-emerald-500/30'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                TRIGGER ({decisions.filter(d => d.decision === 'TRIGGER').length})
              </button>
              <button
                onClick={() => setDecisionFilter('BLOCK')}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-all cursor-pointer ${
                  decisionFilter === 'BLOCK'
                    ? 'bg-amber-500/20 text-amber-700 border border-amber-500/30'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                BLOCK ({decisions.filter(d => d.decision === 'BLOCK').length})
              </button>
            </div>
          </div>
        </div>

        {decisionsLoading && filteredDecisions.length === 0 ? (
          <LoadingSpinner message="Loading decision audit trail..." />
        ) : filteredDecisions.length === 0 ? (
          <div className="p-8">
            <EmptyState 
              title="No decision records found" 
              description={decisionFilter === 'ALL' ? "No pipeline decisions logged matching current filters." : `No ${decisionFilter} decisions found in audit history.`} 
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-card text-muted-foreground uppercase font-semibold border-b border-border tracking-wider">
                <tr>
                  <th className="py-3 px-4">Decision ID</th>
                  <th className="py-3 px-4">Classification</th>
                  <th className="py-3 px-4">Target Pipeline / Rule</th>
                  <th className="py-3 px-4">Condition Evaluated</th>
                  <th className="py-3 px-4">Decision</th>
                  <th className="py-3 px-4">Readiness</th>
                  <th className="py-3 px-4">Audit Reason</th>
                  <th className="py-3 px-4 text-right">Evaluated At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {filteredDecisions.map((dec) => {
                  const isTrigger = dec.decision === 'TRIGGER';
                  return (
                    <tr key={dec.decision_id} className="hover:bg-muted transition-colors">
                      <td className="py-3 px-4 font-bold text-primary">
                        #{dec.decision_id}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wide border ${
                          dec.classification === 'SIMULATED'
                            ? 'bg-amber-500/10 text-amber-700 border-amber-500/20'
                            : dec.classification === 'UNCERTAIN'
                            ? 'bg-purple-500/10 text-violet-700 border-purple-500/20'
                            : 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20'
                        }`}>
                          {dec.classification || 'OPERATIONAL'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-sans font-medium text-foreground">
                        {dec.pipeline_name}
                      </td>
                      <td className="py-3 px-4">
                        <ConditionBadge condition={dec.condition_type} />
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold ${
                          isTrigger 
                            ? 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20' 
                            : 'bg-amber-500/10 text-amber-700 border border-amber-500/20'
                        }`}>
                          {isTrigger ? <Check className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />}
                          {dec.decision}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-foreground/85">
                        {dec.ready_count !== null && dec.total_required !== null 
                          ? `${dec.ready_count} / ${dec.total_required} READY`
                          : '—'}
                      </td>
                      <td className="py-3 px-4 font-sans text-foreground/85 max-w-xs truncate" title={dec.reason}>
                        {dec.reason || '—'}
                      </td>
                      <td className="py-3 px-4 text-right text-muted-foreground text-[11px]">
                        {dec.evaluated_at || dec.triggered_at || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-5 py-3 border-t border-border bg-card text-xs text-muted-foreground flex items-center justify-between font-sans">
          <span>Displaying <strong>{filteredDecisions.length}</strong> of <strong>{decisions.length}</strong> evaluated decisions (Scope: <strong>{scopeFilter}</strong>{pipelineFilter !== 'ALL' ? `, Pipeline: ${pipelineFilter}` : ''})</span>
          <span className="text-muted-foreground hidden sm:inline">Persisted directly in MySQL pipeline_decisions</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. INTERACTIVE EVENT INSPECTOR MODAL */}
      {/* ========================================================================= */}
      {selectedEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-muted/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-card">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-sky-500/10 text-primary border border-sky-500/20">
                  <Code2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                    <span>Event Payload &amp; Kafka Metadata</span>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-sky-500/20 text-primary">
                      #{selectedEventModal.event_id}
                    </span>
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Ingested from real Olist e-commerce stream dataset <strong className="text-foreground/85">{selectedEventModal.dataset_name}</strong>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedEventModal(null)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
                title="Close Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto font-sans">
              {/* Event Attributes Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-semibold">Dataset Version</div>
                  <div className="text-sm font-bold text-foreground font-mono mt-0.5">v{selectedEventModal.dataset_version}</div>
                </div>

                <div className="p-3 rounded-xl bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-semibold">Batch Volume</div>
                  <div className="text-sm font-bold text-foreground font-mono mt-0.5">{selectedEventModal.rows_changed} rows</div>
                </div>

                <div className="p-3 rounded-xl bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-semibold">Lifecycle Status</div>
                  <div className="text-sm font-bold text-emerald-700 font-mono mt-0.5">{selectedEventModal.event_status}</div>
                </div>

                <div className="p-3 rounded-xl bg-card border border-border">
                  <div className="text-[10px] text-muted-foreground uppercase font-semibold">Target Rule</div>
                  <div className="text-sm font-bold text-primary font-mono mt-0.5">{selectedEventModal.condition_type}</div>
                </div>
              </div>

              {/* Realistic Payload Breakdown */}
              <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                <div className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-700" />
                  <span>Realistic E-Commerce Context:</span>
                </div>
                <p className="text-xs text-foreground/85 leading-relaxed">
                  {selectedEventModal.realistic_context?.summary}
                </p>
                {selectedEventModal.realistic_context?.sample_data && (
                  <div className="mt-2 text-xs font-mono text-muted-foreground grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {Object.entries(selectedEventModal.realistic_context.sample_data).map(([k, v]) => (
                      <div key={k} className="p-2 rounded-lg bg-card border border-border">
                        <span className="text-muted-foreground font-semibold">{k}: </span>
                        <span className="text-foreground">{Array.isArray(v) ? v.join(', ') : String(v)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Engine Evaluation Trace */}
              {selectedEventModal.linked_decision ? (
                <div className={`p-4 rounded-xl border ${
                  selectedEventModal.linked_decision.decision === 'TRIGGER'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-700'
                }`}>
                  <div className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Dependency Engine Evaluation Trace:</span>
                  </div>
                  <div className="text-xs font-semibold text-foreground mt-1">
                    Decision: {selectedEventModal.linked_decision.decision} ({selectedEventModal.linked_decision.ready_count} / {selectedEventModal.linked_decision.total_required} Datasets READY)
                  </div>
                  <p className="text-xs text-foreground/85 mt-1">
                    Reason: {selectedEventModal.linked_decision.reason}
                  </p>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-card border border-border text-xs text-muted-foreground italic">
                  Engine evaluation pending or scheduled for next poller cycle.
                </div>
              )}

              {/* Raw JSON Code Block */}
              <div className="relative">
                <div className="flex items-center justify-between pb-1.5 text-xs text-muted-foreground">
                  <span>Raw Kafka Payload JSON:</span>
                  <button
                    onClick={() => handleCopyJson(selectedEventModal)}
                    className="flex items-center gap-1 text-primary hover:text-foreground transition-colors cursor-pointer"
                  >
                    {copiedPayload ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedPayload ? 'Copied!' : 'Copy JSON'}</span>
                  </button>
                </div>
                <pre className="p-4 rounded-xl bg-muted/40 border border-border text-xs font-mono text-emerald-700 overflow-x-auto max-h-52">
                  {JSON.stringify(selectedEventModal, null, 2)}
                </pre>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-border bg-card flex items-center justify-between text-xs text-muted-foreground">
              <span>Source Change ID: <code className="text-primary font-mono">{selectedEventModal.source_change_id}</code></span>
              <button
                onClick={() => setSelectedEventModal(null)}
                className="px-4 py-1.5 rounded-xl bg-card hover:bg-muted text-foreground font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
