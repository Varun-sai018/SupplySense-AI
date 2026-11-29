import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Layers,
  Cpu,
  AlertTriangle,
  ArrowRight,
  Search,
  CheckCircle2,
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
  ReferenceLine,
} from 'recharts';
import MetricCard from '../MetricCard';
import LoadingSpinner from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import {
  getForecasts,
  getForecastCategoryTrends,
  getForecastProducts,
  getModelComparison,
} from '../../api/client';
import { ProvenanceBadge, TabErrorState } from './DashboardShared';

const SLICE_PALETTE = ['#059669', '#2563eb', '#d97706', '#7c3aed', '#ec4899'];

export default function DashboardForecastingTab() {
  const [executions, setExecutions] = useState([]);
  const [selectedExecId, setSelectedExecId] = useState(null);
  const [trendsData, setTrendsData] = useState(null);
  const [productsData, setProductsData] = useState([]);
  const [modelComparison, setModelComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [retryCounter, setRetryCounter] = useState(0);

  // Load available forecast executions cleanly (zero static defaults)
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await getForecasts({ limit: 50 });
        const list = Array.isArray(res) ? res : (res?.forecasts || []);
        if (isMounted) {
          setExecutions(list);
          if (list.length > 0) {
            const preferred =
              list.find(e => e.has_benchmark) ||
              list.find(e => e.row_count === 770) ||
              list[0];
            setSelectedExecId(preferred.execution_id);
          }
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.detail || err.message || 'Unable to load forecast executions.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [retryCounter]);

  // Fetch Category Trends, Top Products & Live Model Comparison when execution changes
  useEffect(() => {
    if (!selectedExecId) return;
    let isMounted = true;
    setLoading(true);

    (async () => {
      try {
        const curExec = executions.find(e => e.execution_id === selectedExecId);
        const benchmarkExec = curExec?.has_benchmark
          ? curExec
          : executions.find(e => e.has_benchmark);

        const [trendsRes, prodsRes, compRes] = await Promise.allSettled([
          getForecastCategoryTrends(selectedExecId, { limit: 10 }),
          getForecastProducts(selectedExecId, { limit: 15, sort_by: 'demand', order: 'desc' }),
          benchmarkExec ? getModelComparison(benchmarkExec.execution_id) : Promise.resolve(null),
        ]);

        if (!isMounted) return;
        setTrendsData(trendsRes.status === 'fulfilled' ? trendsRes.value : null);
        setProductsData(prodsRes.status === 'fulfilled' ? (prodsRes.value?.items || []) : []);
        setModelComparison(compRes.status === 'fulfilled' ? compRes.value : null);
        if (trendsRes.status === 'rejected' && prodsRes.status === 'rejected') {
          setError('Unable to retrieve category trends or SKU demand forecasts for this execution.');
        } else {
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.detail || err.message || 'Failed to load forecast telemetry.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    })();

    return () => { isMounted = false; };
  }, [selectedExecId, executions]);

  const availableCategories = trendsData?.available_categories || [];
  const totalWeeks = trendsData?.weekly_trends?.length || 0;

  const top10Categories = useMemo(
    () => [...availableCategories].sort((a, b) => (b.total_demand || 0) - (a.total_demand || 0)).slice(0, 10),
    [availableCategories]
  );

  const totalDemandSum = useMemo(
    () => availableCategories.reduce((acc, c) => acc + (Number(c.total_demand) || 0), 0),
    [availableCategories]
  );

  const topCategory = top10Categories[0] || null;
  const fastestGrowing = useMemo(() => {
    const growing = availableCategories.filter(c => c.direction === 'GROWING' || (c.velocity_pct && c.velocity_pct > 2.0));
    return [...growing].sort((a, b) => (b.velocity_pct || 0) - (a.velocity_pct || 0))[0] || null;
  }, [availableCategories]);

  // Dynamic Category Pie Data (Top 5 + dynamic remaining category count)
  const categoryPieData = useMemo(() => {
    if (top10Categories.length === 0) return [];
    const top5 = top10Categories.slice(0, 5);
    const top5Sum = top5.reduce((acc, c) => acc + (Number(c.total_demand) || 0), 0);
    const othersDemand = Math.max(0, totalDemandSum - top5Sum);
    const remainingCategories = Math.max(0, availableCategories.length - top5.length);

    const slices = top5.map((c, idx) => ({
      name: (c.english_name || c.category).replace(/_/g, ' '),
      value: Math.round(Number(c.total_demand) || 0),
      color: SLICE_PALETTE[idx] || '#2563eb',
    }));

    if (othersDemand > 0 && remainingCategories > 0) {
      slices.push({
        name: `Other ${remainingCategories} Categories`,
        value: Math.round(othersDemand),
        color: '#475569',
      });
    }
    return slices;
  }, [top10Categories, totalDemandSum, availableCategories.length]);

  // Stock Coverage Days chart data (solves Stock vs Weekly Demand single-axis compression)
  const skuCoverageChartData = useMemo(() => {
    return productsData.slice(0, 10).map(p => {
      const weeklyDemand = Number(p.estimated_weekly_demand) || 0;
      const availableStock = Number(p.available_quantity) || 0;
      const coverageDays = p.stock_coverage_days !== undefined && p.stock_coverage_days !== null
        ? Number(p.stock_coverage_days)
        : (weeklyDemand > 0 ? Math.round((availableStock / weeklyDemand) * 7 * 10) / 10 : 0);
      return {
        skuLabel: p.sku.substring(0, 8),
        fullSku: p.sku,
        category: (p.category_english || p.category || '').replace(/_/g, ' '),
        weeklyDemand,
        availableStock,
        coverageDays: Math.min(90, Math.round(coverageDays * 10) / 10),
        rawCoverageDays: Math.round(coverageDays * 10) / 10,
      };
    });
  }, [productsData]);

  const filteredProducts = useMemo(() => {
    return productsData.filter(p => {
      const q = productSearch.trim().toLowerCase();
      const matchSearch = !q
        || p.sku.toLowerCase().includes(q)
        || (p.category_english && p.category_english.toLowerCase().includes(q))
        || (p.category && p.category.toLowerCase().includes(q));
      const matchCat = categoryFilter === 'ALL'
        || p.category === categoryFilter
        || p.category_english === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [productsData, productSearch, categoryFilter]);

  const selectedExec = executions.find(e => e.execution_id === selectedExecId) || executions[0];
  const isHistorical = selectedExec?.data_provenance === 'HISTORICAL' || selectedExec?.row_count === 770;
  const xgbTest = modelComparison?.test?.xgboost;
  const xgbVal = modelComparison?.validation?.xgboost;
  const activeBenchmark = xgbTest || xgbVal;
  const liveR2Text = activeBenchmark?.r2 !== undefined ? activeBenchmark.r2.toFixed(4) : '—';
  const liveMaeText = activeBenchmark?.mae !== undefined ? activeBenchmark.mae.toFixed(2) : '—';
  const benchmarkSplitLabel = xgbTest ? 'Test Holdout' : (xgbVal ? 'Validation' : 'Pending');

  if (loading && executions.length === 0) {
    return <LoadingSpinner message="Loading live demand forecasting summary..." />;
  }
  if (error && executions.length === 0) {
    return <TabErrorState domain="Demand Forecasting" error={error} onRetry={() => setRetryCounter(c => c + 1)} />;
  }
  if (executions.length === 0) {
    return (
      <EmptyState
        title="No forecast runs available"
        description="Trigger a forecasting pipeline or replay run to inspect ML demand predictions."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Canonical Workspace CTA */}
      <div className="bg-card border border-sky-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h3 className="text-base font-bold text-foreground uppercase tracking-wider">
                Demand Forecasting Executive Summary
              </h3>
              <ProvenanceBadge label={isHistorical ? 'HISTORICAL' : 'OPERATIONAL'} />
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Live category demand distribution and SKU coverage risk summary for Execution <strong className="font-mono text-foreground">#{selectedExecId}</strong> ({totalWeeks} horizon weeks).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedExecId || ''}
              onChange={(e) => setSelectedExecId(Number(e.target.value))}
              className="bg-card border border-border rounded-lg px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              {executions.map(e => (
                <option key={e.execution_id} value={e.execution_id}>
                  Exec #{e.execution_id} — {e.row_count} rows ({e.data_provenance || 'RUN'})
                </option>
              ))}
            </select>

            <Link
              to="/forecasts"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <span>Open Full Trajectory Explorer &amp; Approvals</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <MetricCard
          title="Forecast Volume"
          value={totalDemandSum > 0 ? `${Math.round(totalDemandSum).toLocaleString()} u` : '—'}
          subtitle={`${availableCategories.length} active categories`}
          icon={TrendingUp}
          color="sky"
        />
        <MetricCard
          title="Leading Category"
          value={topCategory ? (topCategory.english_name || topCategory.category).replace(/_/g, ' ') : '—'}
          subtitle={topCategory ? `${Math.round(topCategory.total_demand).toLocaleString()} units predicted` : 'No category data'}
          icon={Layers}
          color="emerald"
        />
        <MetricCard
          title="Model R² / MAE"
          value={liveR2Text}
          subtitle={`${benchmarkSplitLabel} • MAE ${liveMaeText}`}
          icon={Cpu}
          color="indigo"
        />
        <MetricCard
          title="Fastest Growing"
          value={fastestGrowing ? (fastestGrowing.english_name || fastestGrowing.category).replace(/_/g, ' ') : '—'}
          subtitle={fastestGrowing ? `+${fastestGrowing.velocity_pct}% velocity` : 'No growing surge'}
          icon={CheckCircle2}
          color="amber"
        />
      </div>

      {loading ? (
        <LoadingSpinner message={`Loading forecasts for Execution #${selectedExecId}...`} />
      ) : (
        <>
          {/* Non-redundant Executive Charts: Category Share + Stock Coverage vs 14d Safety Target */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Dynamic Category Share Donut */}
            <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-border">
                <div>
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Category Demand Share
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Share across all {availableCategories.length} forecasted categories.
                  </p>
                </div>
                <ProvenanceBadge label={isHistorical ? 'HISTORICAL' : 'OPERATIONAL'} />
              </div>

              <div className="h-64">
                {categoryPieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPieData}
                        cx="50%"
                        cy="45%"
                        innerRadius={48}
                        outerRadius={76}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {categoryPieData.map((entry, idx) => (
                          <Cell key={`cat-pie-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px' }}
                        formatter={(v, name) => [
                          `${Number(v).toLocaleString()} units (${totalDemandSum > 0 ? Math.round((Number(v) / totalDemandSum) * 100) : 0}%)`,
                          name,
                        ]}
                      />
                      <Legend
                        verticalAlign="bottom"
                        height={44}
                        iconType="circle"
                        formatter={(val) => <span className="text-[10px] text-foreground/85 capitalize">{val}</span>}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState title="No category share" description="No category forecasts recorded for this run." />
                )}
              </div>
            </div>

            {/* Days of Stock Coverage vs Safety Threshold (fixes Stock vs Weekly Demand scale compression) */}
            <div className="bg-muted border border-border rounded-2xl p-5 lg:col-span-2 space-y-3">
              <div className="flex justify-between items-center pb-2 border-b border-border">
                <div>
                  <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Top SKUs: Days of Stock Coverage vs 14-Day Safety Target
                  </h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Projected inventory runway (<code className="font-mono text-primary">available_stock / weekly_demand × 7</code>) capped at 90d for legibility.
                  </p>
                </div>
                <ProvenanceBadge label="OPERATIONAL" />
              </div>

              <div className="h-64">
                {skuCoverageChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={skuCoverageChartData} margin={{ top: 14, right: 20, left: 10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                      <XAxis
                        dataKey="skuLabel"
                        tick={{ fill: '#475569', fontSize: 10, fontFamily: 'monospace' }}
                        stroke="#e2e8f0"
                        label={{ value: 'Product SKU (Prefix)', position: 'insideBottom', fill: '#475569', fontSize: 10, dy: 18 }}
                      />
                      <YAxis
                        tick={{ fill: '#475569', fontSize: 10 }}
                        stroke="#e2e8f0"
                        label={{ value: 'Coverage (Days)', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, dy: 45 }}
                      />
                      <ReferenceLine
                        y={14}
                        stroke="#e11d48"
                        strokeDasharray="4 4"
                        label={{ value: '14d Safety Buffer', position: 'insideTopRight', fill: '#e11d48', fontSize: 10 }}
                      />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px' }}
                        formatter={(_v, _name, item) => [
                          `${item.payload.rawCoverageDays} days (Stock: ${item.payload.availableStock} u • Demand: ${item.payload.weeklyDemand} u/wk)`,
                          item.payload.category || 'Coverage',
                        ]}
                        labelFormatter={(_lbl, items) => `SKU ${items?.[0]?.payload?.fullSku || ''}`}
                      />
                      <Bar dataKey="coverageDays" name="Days of Coverage" radius={[5, 5, 0, 0]}>
                        {skuCoverageChartData.map((entry, idx) => (
                          <Cell
                            key={`cov-${idx}`}
                            fill={entry.rawCoverageDays < 7 ? '#e11d48' : entry.rawCoverageDays < 14 ? '#d97706' : '#059669'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyState title="No SKU coverage data" description="SKU inventory mapping unavailable for this execution." />
                )}
              </div>
            </div>
          </div>

          {/* Top 10 High-Demand SKUs Table & Search */}
          <div className="bg-muted border border-border rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-border">
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700" />
                  <span>Top Demand SKUs &amp; Stockout Risk Overview</span>
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Highest-demand SKUs in Execution #{selectedExecId}. Use the Forecasting &amp; Approvals workspace to submit replenishment actions.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    placeholder="Filter SKU or category..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="bg-card border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-sky-500 w-44 sm:w-52"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-card border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-sky-500 cursor-pointer"
                >
                  <option value="ALL">All Categories</option>
                  {top10Categories.map(c => (
                    <option key={c.category} value={c.category}>
                      {(c.english_name || c.category).replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-card text-muted-foreground uppercase text-[10px] font-semibold border-b border-border">
                    <tr>
                      <th className="py-2.5 px-3">SKU</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3 text-right">Weekly Demand</th>
                      <th className="py-2.5 px-3 text-right">Available Stock</th>
                      <th className="py-2.5 px-3 text-right">Coverage</th>
                      <th className="py-2.5 px-3 text-right">Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono">
                    {filteredProducts.map(p => (
                      <tr key={p.sku} className="hover:bg-card transition-colors">
                        <td className="py-2 px-3 text-primary font-semibold">{p.sku.slice(0, 12)}…</td>
                        <td className="py-2 px-3 font-sans text-foreground/85 capitalize">{(p.category_english || p.category || '').replace(/_/g, ' ')}</td>
                        <td className="py-2 px-3 text-right text-foreground">{Number(p.estimated_weekly_demand || 0).toFixed(1)} u/wk</td>
                        <td className="py-2 px-3 text-right text-foreground/85">{p.available_quantity ?? 0} u</td>
                        <td className="py-2 px-3 text-right text-foreground/85">{p.stock_coverage_days ?? 0}d</td>
                        <td className="py-2 px-3 text-right">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-sans font-bold uppercase ${
                            p.stockout_risk === 'CRITICAL_STOCKOUT' || p.stockout_risk === 'HIGH_RISK'
                              ? 'bg-rose-500/10 text-rose-700 border border-rose-500/20'
                              : 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20'
                          }`}>
                            {(p.stockout_risk || 'HEALTHY').replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState title="No matching SKUs" description="Adjust search filters or switch executions." />
            )}
          </div>
        </>
      )}
    </div>
  );
}
