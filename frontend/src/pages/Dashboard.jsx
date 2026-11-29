import React, { Suspense, lazy, useState, useEffect, useCallback, useRef } from 'react';
import {
  Activity,
  AlertCircle,
  TrendingUp,
  DollarSign,
  BarChart2,
  BookOpen,
  Package,
} from 'lucide-react';
import {
  getSummary,
  getExecutions,
  getAnalystMetrics,
} from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';
import ExecutionModal from '../components/ExecutionModal';
import OverviewTab from '../components/dashboard/OverviewTab';

const DashboardForecastingTab = lazy(() => import('../components/dashboard/DashboardForecastingTab'));
const FinancialTab = lazy(() => import('../components/dashboard/FinancialTab'));
const ProductsTab = lazy(() => import('../components/dashboard/ProductsTab'));
const ProvenanceTab = lazy(() => import('../components/dashboard/ProvenanceTab'));
const InventoryTab = lazy(() => import('../components/InventoryTab'));

const TABS = [
  { id: 'overview',    label: 'Executive & Pipeline Operations',   icon: Activity },
  { id: 'forecasting', label: 'Demand Forecasting (XGBoost)',      icon: TrendingUp },
  { id: 'financial',   label: 'Sales & E-Commerce Financials',     icon: DollarSign },
  { id: 'products',    label: 'Product Catalog & Top Categories',  icon: BarChart2 },
  { id: 'provenance',  label: 'Data Quality & Provenance Catalog', icon: BookOpen },
  { id: 'inventory',   label: 'Inventory & Supply',                icon: Package },
];

function TabBar({ active, onChange }) {
  return (
    <div className="flex gap-1 border-b border-border overflow-x-auto pb-0">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
            active === id
              ? 'text-primary border-primary bg-primary/5'
              : 'text-muted-foreground border-transparent hover:text-foreground hover:border-foreground/30'
          }`}
        >
          <Icon className="w-3.5 h-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Dashboard({
  refreshTrigger,
  inventoryTrigger,
  sseStatus,
  sseEvents,
  latestEvent,
  defaultTab = 'overview',
}) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [summary, setSummary] = useState(null);
  const [recentExecs, setRecentExecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedExecId, setSelectedExecId] = useState(null);

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  const [domainData, setDomainData] = useState({
    financial: null,
    products: null,
    provenance_catalog: null,
  });

  const [domainLoading, setDomainLoading] = useState({});
  const [domainError, setDomainError] = useState({});

  const inFlightRef = useRef({});
  const abortControllersRef = useRef({});

  const fetchDomain = useCallback(async (domain, forceRefresh = false) => {
    if (inFlightRef.current[domain]) {
      return inFlightRef.current[domain];
    }

    if (abortControllersRef.current[domain]) {
      abortControllersRef.current[domain].abort();
    }
    const controller = new AbortController();
    abortControllersRef.current[domain] = controller;

    setDomainLoading(prev => ({ ...prev, [domain]: true }));
    setDomainError(prev => ({ ...prev, [domain]: null }));

    const requestPromise = (async () => {
      try {
        const res = await getAnalystMetrics(
          { domain, refresh: forceRefresh },
          { signal: controller.signal }
        );

        const financialPayload = res.financial || (domain === 'financial' ? res : null);
        const productsPayload = res.products || (domain === 'products' ? res : null);
        const provenancePayload = res.provenance_catalog || (domain === 'provenance' ? res : null);

        setDomainData(prev => ({
          ...prev,
          ...(financialPayload && { financial: financialPayload }),
          ...(productsPayload && { products: productsPayload }),
          ...(provenancePayload && { provenance_catalog: provenancePayload }),
        }));
        setDomainError(prev => ({ ...prev, [domain]: null }));
      } catch (err) {
        if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
          console.error(`Error fetching domain '${domain}':`, err);
          setDomainError(prev => ({
            ...prev,
            [domain]: err.response?.data?.detail || err.message || `Failed to load ${domain} telemetry`,
          }));
        }
      } finally {
        delete inFlightRef.current[domain];
        setDomainLoading(prev => ({ ...prev, [domain]: false }));
      }
    })();

    inFlightRef.current[domain] = requestPromise;
    return requestPromise;
  }, []);

  const hasLoadedSummaryRef = useRef(false);

  const loadOverview = useCallback(async (signal) => {
    try {
      if (!hasLoadedSummaryRef.current) setLoading(true);
      const [sumData, execsData] = await Promise.all([
        getSummary({ signal }),
        getExecutions({ limit: 8, exclude_simulated: true, scope: 'OPERATIONAL' }, { signal }),
      ]);
      hasLoadedSummaryRef.current = true;
      setSummary(sumData);
      setRecentExecs(Array.isArray(execsData) ? execsData : (execsData?.items || []));
      setError(null);
    } catch (err) {
      if (err.name !== 'CanceledError' && err.code !== 'ERR_CANCELED') {
        if (!hasLoadedSummaryRef.current) {
          setError(err.response?.data?.detail || err.message || 'Unable to connect to SupplySense AI backend.');
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadOverview(controller.signal);
    return () => {
      controller.abort();
    };
  }, [refreshTrigger, loadOverview]);

  useEffect(() => {
    if (activeTab === 'financial' && !domainData.financial && !domainLoading.financial) {
      fetchDomain('financial');
    } else if (activeTab === 'products' && !domainData.products && !domainLoading.products) {
      fetchDomain('products');
    } else if (activeTab === 'provenance' && !domainData.provenance_catalog && !domainLoading.provenance) {
      fetchDomain('provenance');
    }
  }, [activeTab, domainData, domainLoading, fetchDomain]);

  useEffect(() => {
    return () => {
      Object.values(abortControllersRef.current).forEach(c => {
        try { c.abort(); } catch { /* ignore */ }
      });
    };
  }, []);

  if (loading && !summary) {
    return <LoadingSpinner message="Aggregating operational pipeline metrics..." />;
  }

  if (error && !summary) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-destructive flex items-start gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-destructive" />
        <div>
          <h3 className="text-base font-semibold">Observability Service Unreachable</h3>
          <p className="text-sm text-destructive/80 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div>
        <h2 className="text-2xl font-bold text-foreground tracking-tight flex items-center gap-2.5">
          <span>SupplySense AI — Event-Conditioned Orchestration &amp; Demand Forecasting</span>
          <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs font-mono font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            LIVE PLATFORM ACTIVE
          </span>
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Autonomous data engineering platform: Real-time Kafka event streaming, multi-table dependency orchestration (ALL, QUORUM, ANY), and automated XGBoost forecasting on real Brazilian E-Commerce data.
        </p>
      </div>

      {/* Workspace Tab Bar */}
      <TabBar active={activeTab} onChange={setActiveTab} />

      {/* Active Tab Panel */}
      <Suspense fallback={<LoadingSpinner message="Loading workspace tab..." />}>
        {activeTab === 'overview' && (
          <OverviewTab
            summary={summary}
            recentExecs={recentExecs}
            onSelectExec={setSelectedExecId}
          />
        )}

        {activeTab === 'forecasting' && (
          <DashboardForecastingTab />
        )}

        {activeTab === 'financial' && (
          <FinancialTab
            data={domainData.financial}
            loading={domainLoading.financial}
            error={domainError.financial}
            onRetry={() => fetchDomain('financial', true)}
          />
        )}

        {activeTab === 'products' && (
          <ProductsTab
            productsData={domainData.products}
            loading={domainLoading.products}
            error={domainError.products}
            onRetry={() => fetchDomain('products', true)}
          />
        )}

        {activeTab === 'provenance' && (
          <ProvenanceTab
            items={domainData.provenance_catalog}
            loading={domainLoading.provenance}
            error={domainError.provenance}
            onRetry={() => fetchDomain('provenance', true)}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryTab
            refreshTrigger={inventoryTrigger ?? refreshTrigger}
            sseStatus={sseStatus}
            sseEvents={sseEvents}
            latestEvent={latestEvent}
          />
        )}
      </Suspense>

      {/* Execution Detail Modal */}
      {selectedExecId && (
        <ExecutionModal executionId={selectedExecId} onClose={() => setSelectedExecId(null)} />
      )}
    </div>
  );
}
