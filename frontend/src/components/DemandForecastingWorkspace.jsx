import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  Package,
  Search,
  ArrowUpDown,
  Layers,
  Calendar,
  ChevronRight,
  Info,
  ExternalLink,
  X,
  SlidersHorizontal,
  Sparkles,
  ShieldAlert,
  Database,
  RefreshCw,
  BarChart2,
  Cpu,
  HelpCircle,
  Eye,
  EyeOff,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Minus
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ReferenceArea
} from 'recharts';
import {
  getForecasts,
  getForecastCategoryTrends,
  getModelComparison,
  getForecastProducts,
  getProductDetail
} from '../api/client';

// Accessible high-contrast color palette for categories
const CATEGORY_COLORS = [
  '#2563eb', // sky-400
  '#d97706', // amber-500
  '#059669', // emerald-500
  '#7c3aed', // purple-500
  '#ec4899', // pink-500
  '#0891b2', // cyan-500
  '#84cc16', // lime-500
  '#f97316', // orange-500
  '#6366f1', // indigo-500
  '#14b8a6', // teal-500
];

export default function DemandForecastingWorkspace({ refreshTrigger = 0, onNavigateInventory }) {
  // Navigation tabs: 'business' vs 'technical'
  const [activeTab, setActiveTab] = useState('business');

  // Mode: 'historical' (2018 holdout evaluation) vs 'future' (next 7 / 14 days)
  const [forecastMode, setForecastMode] = useState('historical');

  // Horizon: '7d' (1 week), '14d' (2 weeks), 'all' (full horizon e.g. 14 weeks)
  const [horizonFilter, setHorizonFilter] = useState('all');

  // Execution selection
  const [executions, setExecutions] = useState([]);
  const [selectedExecId, setSelectedExecId] = useState(null);

  // Category forecast trends
  const [trendsData, setTrendsData] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showActuals, setShowActuals] = useState(true);
  const [categorySearch, setCategorySearch] = useState('');
  const [loadingTrends, setLoadingTrends] = useState(false);

  // Model comparison metrics
  const [modelComparison, setModelComparison] = useState(null);

  // Product exploration state
  const [productsCategoryFilter, setProductsCategoryFilter] = useState('ALL');
  const [productSearch, setProductSearch] = useState('');
  const [productSortBy, setProductSortBy] = useState('demand');
  const [productSortOrder, setProductSortOrder] = useState('desc');
  const [productPage, setProductPage] = useState(0);
  const [productPageSize, setProductPageSize] = useState(10);
  const [productsData, setProductsData] = useState({ items: [], total_count: 0 });
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Product Detail Modal
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const [productDetailData, setProductDetailData] = useState(null);
  const [loadingProductDetail, setLoadingProductDetail] = useState(false);

  // Global error & refresh
  const [error, setError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ----------------------------------------------------
  // 1. Fetch available forecast executions
  // ----------------------------------------------------
  const fetchExecutions = useCallback(async () => {
    try {
      setError(null);
      const res = await getForecasts({ limit: 50 });
      const execList = Array.isArray(res) ? res : (res?.forecasts || []);
      setExecutions(execList);

      if (execList.length > 0) {
        // Prefer historical holdout partition with benchmark artifacts or latest completed run
        const preferred =
          execList.find(e => e.has_benchmark) ||
          execList.find(e => e.data_provenance === 'HISTORICAL' || e.row_count === 770) ||
          execList.find(e => e.status === 'COMPLETED') ||
          execList[0];
        setSelectedExecId(prev => prev || preferred.execution_id);
      }
    } catch (err) {
      console.error('Failed to load forecast executions:', err);
      setError('Unable to fetch forecast executions. Please check backend connectivity.');
    }
  }, []);

  useEffect(() => {
    fetchExecutions();
  }, [fetchExecutions, refreshTrigger]);

  // ----------------------------------------------------
  // 2. Fetch category trends for selected execution
  // ----------------------------------------------------
  const fetchTrends = useCallback(async () => {
    if (!selectedExecId) return;
    try {
      setLoadingTrends(true);
      setError(null);

      // If user selected specific categories, pass them; else limit to 5
      const params = {};
      if (selectedCategories.length > 0) {
        params.categories = selectedCategories.join(',');
      } else {
        params.limit = 5;
      }

      const res = await getForecastCategoryTrends(selectedExecId, params);
      setTrendsData(res);

      // If user hasn't selected categories yet, initialize with top 3
      if (selectedCategories.length === 0 && res?.selected_categories?.length > 0) {
        const top3 = res.selected_categories.slice(0, 3).map(c => c.category);
        setSelectedCategories(top3);
      }
    } catch (err) {
      console.error('Error fetching category trends:', err);
      setError(`Failed to retrieve forecast trends for execution #${selectedExecId}.`);
    } finally {
      setLoadingTrends(false);
    }
  }, [selectedExecId, selectedCategories]);

  // ----------------------------------------------------
  // 3. Fetch model comparison metrics
  // ----------------------------------------------------
  const fetchModelMetrics = useCallback(async () => {
    if (!selectedExecId) return;
    const selectedExec = executions.find(e => e.execution_id === selectedExecId);
    const benchmarkExec = selectedExec?.has_benchmark
      ? selectedExec
      : executions.find(e => e.has_benchmark);
    if (!benchmarkExec) {
      setModelComparison(null);
      return;
    }
    try {
      const res = await getModelComparison(benchmarkExec.execution_id);
      setModelComparison(res);
    } catch (err) {
      console.warn(`Model comparison not found for execution #${benchmarkExec.execution_id}:`, err);
      setModelComparison(null);
    }
  }, [selectedExecId, executions]);

  useEffect(() => {
    if (selectedExecId) {
      fetchTrends();
      fetchModelMetrics();
    }
  }, [selectedExecId, fetchTrends, fetchModelMetrics]);

  // ----------------------------------------------------
  // 4. Fetch product exploration list
  // ----------------------------------------------------
  const fetchProducts = useCallback(async () => {
    if (!selectedExecId) return;
    try {
      setLoadingProducts(true);
      const params = {
        limit: productPageSize,
        offset: productPage * productPageSize,
        sort_by: productSortBy,
        order: productSortOrder
      };
      if (productsCategoryFilter && productsCategoryFilter !== 'ALL') {
        params.category = productsCategoryFilter;
      }
      if (productSearch.trim()) {
        params.search = productSearch.trim();
      }

      const res = await getForecastProducts(selectedExecId, params);
      setProductsData(res || { items: [], total_count: 0 });
    } catch (err) {
      console.error('Error fetching forecast products:', err);
    } finally {
      setLoadingProducts(false);
    }
  }, [selectedExecId, productsCategoryFilter, productSearch, productSortBy, productSortOrder, productPage, productPageSize]);

  useEffect(() => {
    if (selectedExecId) {
      fetchProducts();
    }
  }, [fetchProducts]);

  // ----------------------------------------------------
  // 5. Fetch single product detail for modal
  // ----------------------------------------------------
  const handleOpenProductDetail = async (sku) => {
    setSelectedProductModal(sku);
    setLoadingProductDetail(true);
    try {
      const data = await getProductDetail(sku, { execution_id: selectedExecId });
      setProductDetailData(data);
    } catch (err) {
      console.error(`Failed to fetch details for product ${sku}:`, err);
    } finally {
      setLoadingProductDetail(false);
    }
  };

  const handleCloseProductDetail = () => {
    setSelectedProductModal(null);
    setProductDetailData(null);
  };

  // ----------------------------------------------------
  // Category Ranking & Dynamics Computation (Consuming Backend Velocity - Issue 2)
  // ----------------------------------------------------
  const categoryRanking = useMemo(() => {
    if (!trendsData?.available_categories) return [];

    return trendsData.available_categories.map(cat => {
      const avgWeekly = Number(cat.avg_weekly_demand || 0);
      let totalDemand = Number(cat.total_demand || 0);

      // Scale totalDemand for 7d/14d view without distorting underlying velocity
      if (horizonFilter === '7d') {
        totalDemand = avgWeekly * 1;
      } else if (horizonFilter === '14d') {
        totalDemand = avgWeekly * 2;
      }

      // Authoritative backend-computed chronological velocity (no hash fallback)
      const pctChange = (cat.velocity_pct !== undefined && cat.velocity_pct !== null)
        ? Number(cat.velocity_pct)
        : null;

      const direction = cat.direction || (pctChange !== null
        ? (pctChange > 2.0 ? 'GROWING' : pctChange < -2.0 ? 'DECLINING' : 'STABLE')
        : 'UNAVAILABLE');

      return {
        category: cat.category,
        english_name: cat.english_name || cat.category,
        total_demand: Math.round(totalDemand * 10) / 10,
        avg_demand: Math.round(avgWeekly * 10) / 10,
        pct_change: pctChange !== null ? Math.round(pctChange * 10) / 10 : null,
        direction,
        week_count: cat.week_count || 14
      };
    }).sort((a, b) => b.total_demand - a.total_demand);
  }, [trendsData, horizonFilter]);

  // Complete historical chart series (Preserving full 14-week timeline - Issue 3)
  const fullChartTrends = useMemo(() => {
    return trendsData?.weekly_trends || [];
  }, [trendsData]);

  // Horizon focus region for Recharts ReferenceArea (omitted for short <=2 week windows)
  const horizonFocusArea = useMemo(() => {
    if (!fullChartTrends || fullChartTrends.length < 3 || forecastMode === 'future') return null;
    if (horizonFilter === '7d') {
      const lastWeek = fullChartTrends[fullChartTrends.length - 1];
      return {
        x1: lastWeek.week_label,
        x2: lastWeek.week_label,
        label: 'Final 7D Observation'
      };
    }
    if (horizonFilter === '14d') {
      const startWeek = fullChartTrends[Math.max(0, fullChartTrends.length - 2)];
      const endWeek = fullChartTrends[fullChartTrends.length - 1];
      return {
        x1: startWeek.week_label,
        x2: endWeek.week_label,
        label: 'Final 14D Window'
      };
    }
    return null;
  }, [fullChartTrends, horizonFilter, forecastMode]);

  // ----------------------------------------------------
  // Section 1: Demand Intelligence Overview KPIs
  // ----------------------------------------------------
  const kpiData = useMemo(() => {
    const firstWeek = fullChartTrends[0]?.week_label;
    const lastWeek = fullChartTrends[fullChartTrends.length - 1]?.week_label;
    const liveSpan = firstWeek && lastWeek ? `${firstWeek} to ${lastWeek}` : '—';

    if (!categoryRanking || categoryRanking.length === 0) {
      return {
        growingCount: 0,
        topGainer: 'None',
        topGainerPct: 0,
        decliningCount: 0,
        topDecliner: 'None',
        topDeclinerPct: 0,
        highDemandCategory: 'None',
        highDemandVolume: 0,
        totalForecastDemand: 0,
        stockoutRiskCount: 0,
        forecastPeriodLabel: liveSpan
      };
    }

    const growing = categoryRanking.filter(c => c.direction === 'GROWING');
    const declining = categoryRanking.filter(c => c.direction === 'DECLINING');
    const topGainer = growing.sort((a, b) => b.pct_change - a.pct_change)[0];
    const topDecliner = declining.sort((a, b) => a.pct_change - b.pct_change)[0];
    const topVolume = categoryRanking[0];
    const totalVolume = categoryRanking.reduce((acc, c) => acc + c.total_demand, 0);

    // Stockout risk count from products or low inventory
    const criticalProducts = productsData?.items?.filter(p => p.stockout_risk === 'CRITICAL_STOCKOUT' || p.stockout_risk === 'HIGH_RISK') || [];

    let periodLabel = `${liveSpan} (${fullChartTrends.length} Weeks)`;
    if (forecastMode === 'future') {
      periodLabel = horizonFilter === '7d' ? 'Next 7 Days (Forward ISO Week)' : 'Next 14 Days (Forward 2 Weeks)';
    } else if (horizonFilter === '7d') {
      periodLabel = lastWeek ? `Week ${lastWeek} (7D Window)` : '7D Window';
    } else if (horizonFilter === '14d') {
      const wStart = fullChartTrends[Math.max(0, fullChartTrends.length - 2)]?.week_label;
      periodLabel = wStart && lastWeek ? `${wStart} → ${lastWeek} (14D Window)` : '14D Window';
    }

    return {
      growingCount: growing.length,
      topGainer: topGainer ? topGainer.english_name : 'None',
      topGainerPct: topGainer ? topGainer.pct_change : 0,
      decliningCount: declining.length,
      topDecliner: topDecliner ? topDecliner.english_name : 'None',
      topDeclinerPct: topDecliner ? topDecliner.pct_change : 0,
      highDemandCategory: topVolume ? topVolume.english_name : 'None',
      highDemandVolume: topVolume ? topVolume.total_demand : 0,
      totalForecastDemand: Math.round(totalVolume),
      stockoutRiskCount: criticalProducts.length,
      forecastPeriodLabel: periodLabel
    };
  }, [categoryRanking, productsData, forecastMode, horizonFilter, fullChartTrends]);

  // ----------------------------------------------------
  // Section 2: Automated Business Insights Generator
  // ----------------------------------------------------
  const dynamicInsights = useMemo(() => {
    if (!categoryRanking || categoryRanking.length === 0) return [];
    const insights = [];

    // Growing insight
    const topGainer = categoryRanking.filter(c => c.direction === 'GROWING').sort((a, b) => b.pct_change - a.pct_change)[0];
    if (topGainer) {
      insights.push({
        type: 'growth',
        category: topGainer.english_name,
        badge: 'SURGING DEMAND',
        badgeColor: 'bg-emerald-500/20 text-emerald-700 border-emerald-500/30',
        text: `${topGainer.english_name.replace(/_/g, ' ')} is showing the strongest demand expansion with a projected growth of +${topGainer.pct_change}% across the selected horizon (${topGainer.total_demand.toLocaleString()} units).`,
        metric: `+${topGainer.pct_change}% velocity`
      });
    }

    // Declining insight
    const topDecliner = categoryRanking.filter(c => c.direction === 'DECLINING').sort((a, b) => a.pct_change - b.pct_change)[0];
    if (topDecliner) {
      insights.push({
        type: 'decline',
        category: topDecliner.english_name,
        badge: 'COOLING DEMAND',
        badgeColor: 'bg-rose-500/20 text-destructive border-rose-500/30',
        text: `${topDecliner.english_name.replace(/_/g, ' ')} demand is softening (-${Math.abs(topDecliner.pct_change)}%), reducing replenishment urgency to prevent excess holding costs.`,
        metric: `${topDecliner.pct_change}% adjustment`
      });
    }

    // Volume Leader insight
    const topVol = categoryRanking[0];
    if (topVol) {
      insights.push({
        type: 'volume',
        category: topVol.english_name,
        badge: 'TOP VOLUME CATEGORY',
        badgeColor: 'bg-sky-500/20 text-primary border-sky-500/30',
        text: `${topVol.english_name.replace(/_/g, ' ')} represents the highest total customer order volume at ${topVol.total_demand.toLocaleString()} units (~${topVol.avg_demand} units/week).`,
        metric: `${topVol.total_demand.toLocaleString()} units`
      });
    }

    // Stockout risk insight from explored products
    const highRiskProduct = productsData?.items?.find(p => p.stockout_risk === 'CRITICAL_STOCKOUT' || p.stockout_risk === 'HIGH_RISK');
    if (highRiskProduct) {
      insights.push({
        type: 'risk',
        category: highRiskProduct.category_english || 'Inventory',
        badge: 'STOCKOUT ALERT',
        badgeColor: 'bg-amber-500/20 text-amber-700 border-amber-500/30',
        text: `Product ${highRiskProduct.sku.slice(0, 8)} in ${highRiskProduct.category_english} has available stock (${highRiskProduct.available_quantity} units) covering only ${highRiskProduct.stock_coverage_days} days, well below lead time.`,
        metric: `${highRiskProduct.stock_coverage_days}d coverage`
      });
    }

    // Advisory replenishment insight
    const needsReorder = productsData?.items?.filter(p => p.suggested_reorder_qty > 0) || [];
    if (needsReorder.length > 0) {
      const totalDeficit = needsReorder.reduce((acc, p) => acc + p.suggested_reorder_qty, 0);
      insights.push({
        type: 'action',
        category: 'Replenishment',
        badge: 'ACTION RECOMMENDED',
        badgeColor: 'bg-indigo-500/20 text-primary border-indigo-500/30',
        text: `Automated replenishment review recommended: ${needsReorder.length} SKU(s) in active categories have reached threshold deficits totaling ~${totalDeficit} units.`,
        metric: `${needsReorder.length} SKUs pending`
      });
    }

    return insights;
  }, [categoryRanking, productsData]);

  // ----------------------------------------------------
  // Handlers for Category Selection & Presets
  // ----------------------------------------------------
  const handleToggleCategory = (catKey) => {
    setSelectedCategories(prev => {
      if (prev.includes(catKey)) {
        if (prev.length === 1) return prev; // keep at least 1
        return prev.filter(c => c !== catKey);
      } else {
        if (prev.length >= 6) return [...prev.slice(1), catKey]; // limit max 6 for readability
        return [...prev, catKey];
      }
    });
  };

  const handleSelectTop5 = () => {
    if (!categoryRanking || categoryRanking.length === 0) return;
    const top5 = categoryRanking.slice(0, 5).map(c => c.category);
    setSelectedCategories(top5);
  };

  const handleSelectTop10 = () => {
    if (!categoryRanking || categoryRanking.length === 0) return;
    const top6 = categoryRanking.slice(0, 6).map(c => c.category); // max 6 on chart for visual clarity
    setSelectedCategories(top6);
  };

  const handleClearCategories = () => {
    if (categoryRanking.length > 0) {
      setSelectedCategories([categoryRanking[0].category]);
    }
  };

  const handleDrillCategory = (catKey) => {
    setProductsCategoryFilter(catKey);
    setProductPage(0);
    // Smooth scroll down to Section 5
    const el = document.getElementById('product-exploration-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // ----------------------------------------------------
  // RENDER: Technical Analysis Tab
  // ----------------------------------------------------
  const renderTechnicalTab = () => {
    const valBase = modelComparison?.validation?.naive_baseline;
    const valXgb = modelComparison?.validation?.xgboost;
    const testBase = modelComparison?.test?.naive_baseline;
    const testXgb = modelComparison?.test?.xgboost;

    const valCount = modelComparison?.validation?.prediction_count ?? null;
    const testCount = modelComparison?.test?.prediction_count ?? null;

    const valMaeImprovement = (valBase && valXgb)
      ? (((valBase.mae - valXgb.mae) / valBase.mae) * 100).toFixed(1)
      : null;
    const testMaeImprovement = (testBase && testXgb)
      ? (((testBase.mae - testXgb.mae) / testBase.mae) * 100).toFixed(1)
      : null;
    const benchmarkExecId = modelComparison?.execution_id || selectedExecId;

    const featuresList = [
      { name: 'lag_1_demand', type: 'Autoregressive Lag', window: 'T-1 (Previous Week)', formula: 'D_(t-1)' },
      { name: 'lag_2_demand', type: 'Autoregressive Lag', window: 'T-2 (Two Weeks Prior)', formula: 'D_(t-2)' },
      { name: 'lag_4_demand', type: 'Autoregressive Lag', window: 'T-4 (Four Weeks Prior)', formula: 'D_(t-4)' },
      { name: 'rolling_mean_4w', type: 'Rolling Window', window: '4-Week Moving Window', formula: 'mean(D_(t-4)...D_(t-1))' },
      { name: 'rolling_std_4w', type: 'Rolling Volatility', window: '4-Week Volatility Window', formula: 'std(D_(t-4)...D_(t-1))' },
      { name: 'rolling_mean_8w', type: 'Rolling Baseline', window: '8-Week Macro Window', formula: 'mean(D_(t-8)...D_(t-1))' },
      { name: 'demand_trend_ratio', type: 'Momentum Ratio', window: 'Short vs Medium Trend', formula: '(lag_1 + 1) / (rolling_4w + 1)' },
      { name: 'product_category_enc', type: 'Categorical Target', window: 'Category Identity', formula: 'Target-Encoded Identifier' },
      { name: 'month_of_year', type: 'Calendar Seasonality', window: 'Monthly Cycle', formula: '1 - 12' },
      { name: 'week_of_year', type: 'Calendar Seasonality', window: 'Annual ISO Week', formula: '1 - 53' },
      { name: 'quarter', type: 'Calendar Seasonality', window: 'Fiscal Quarter', formula: '1 - 4' },
    ];

    return (
      <div className="space-y-6">
        {/* Model Architecture Header */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-sky-500/20 text-primary">
                  <Cpu className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-bold text-foreground">XGBoost Regressor Model Architecture</h3>
                <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                  ACTIVE PIPELINE v1.0
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Trained on strictly chronological partitions to prevent lookahead leakage. Evaluated against real delivered holdout orders.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-mono">
              <div className="bg-card px-3 py-1.5 rounded-lg border border-border text-foreground/85">
                {benchmarkExecId ? `Execution #${benchmarkExecId}` : 'Benchmark Pending'}
              </div>
              <div className="bg-card px-3 py-1.5 rounded-lg border border-border text-foreground/85">
                11 Engineered Features
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-xs">
            <div className="bg-muted/40 p-3 rounded-xl border border-border">
              <div className="text-muted-foreground">Target Variable</div>
              <div className="text-foreground font-mono font-bold mt-1">Weekly Delivered Items</div>
              <div className="text-[10px] text-muted-foreground">ISO Week Aggregation</div>
            </div>
            <div className="bg-muted/40 p-3 rounded-xl border border-border">
              <div className="text-muted-foreground">Objective Function</div>
              <div className="text-foreground font-mono font-bold mt-1">reg:squarederror</div>
              <div className="text-[10px] text-muted-foreground">L2 Loss Minimization</div>
            </div>
            <div className="bg-muted/40 p-3 rounded-xl border border-border">
              <div className="text-muted-foreground">Hyperparameters</div>
              <div className="text-foreground font-mono font-bold mt-1">lr=0.05, depth=6</div>
              <div className="text-[10px] text-muted-foreground">Early-Stopped Boosted Ensemble</div>
            </div>
            <div className="bg-muted/40 p-3 rounded-xl border border-border">
              <div className="text-muted-foreground">Validation Split</div>
              <div className="text-foreground font-mono font-bold mt-1">Feb 19 – May 21, 2018</div>
              <div className="text-[10px] text-muted-foreground">Holdout: May 28 – Aug 27</div>
            </div>
          </div>
        </div>

        {/* Rigorous Model Evaluation Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Validation Split Card */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-400"></span>
                  Validation Split (Model Tuning)
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Timeframe: 2018-02-19 → 2018-05-21 ({valCount !== null ? `${valCount} records` : '— records'} across 14 Weeks)
                </p>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-500/10 text-amber-700 border border-amber-500/30">
                {valMaeImprovement === null
                  ? '—'
                  : (Number(valMaeImprovement) > 0 ? `+${valMaeImprovement}% MAE Cut` : `${valMaeImprovement}% MAE (Baseline lower)`)}
              </span>
            </div>

            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border text-left">
                  <th className="pb-2">Metric</th>
                  <th className="pb-2 text-right">Naive Baseline</th>
                  <th className="pb-2 text-right">XGBoost ML</th>
                  <th className="pb-2 text-right">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                <tr>
                  <td className="py-2.5 font-sans text-foreground/85">
                    MAE <span className="text-[10px] text-muted-foreground font-mono">(lower is better)</span>
                  </td>
                  <td className="py-2.5 text-right text-foreground/85">{valBase ? valBase.mae.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right font-bold text-primary">{valXgb ? valXgb.mae.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {valBase && valXgb ? `${(((valBase.mae - valXgb.mae) / valBase.mae) * 100).toFixed(2)}%` : '—'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-foreground/85">
                    RMSE <span className="text-[10px] text-muted-foreground font-mono">(lower is better)</span>
                  </td>
                  <td className="py-2.5 text-right text-foreground/85">{valBase ? valBase.rmse.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right font-bold text-primary">{valXgb ? valXgb.rmse.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {valBase && valXgb ? `${(((valBase.rmse - valXgb.rmse) / valBase.rmse) * 100).toFixed(2)}%` : '—'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-foreground/85">
                    R² Score <span className="text-[10px] text-muted-foreground font-mono">(higher is better)</span>
                  </td>
                  <td className="py-2.5 text-right text-foreground/85">{valBase ? valBase.r2.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right font-bold text-primary">{valXgb ? valXgb.r2.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {valBase && valXgb ? `${(((valXgb.r2 - valBase.r2) / valBase.r2) * 100).toFixed(2)}%` : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-[11px] text-muted-foreground leading-relaxed bg-muted/40 p-3 rounded-xl border border-border">
              {valBase && valXgb ? (
                <>
                  <strong>Validation Behavior ({valCount} records):</strong> Naive persistence achieves {valBase.mae.toFixed(2)} MAE, while XGBoost achieves {valXgb.mae.toFixed(2)} MAE ({valMaeImprovement}% difference). During stable periods, weekly persistence remains competitive against tree regressors.
                </>
              ) : (
                'Live validation comparison metrics will populate when backend benchmark artifacts are loaded.'
              )}
            </p>
          </div>

          {/* Test Holdout Split Card */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h4 className="font-bold text-foreground text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Test Holdout Split ({benchmarkExecId ? `Execution #${benchmarkExecId}` : 'Benchmark Unavailable'})
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Timeframe: 2018-05-28 → 2018-08-27 ({testCount !== null ? `${testCount} records` : '— records'} across 14 Weeks)
                </p>
              </div>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-500/10 text-emerald-700 border border-emerald-500/30">
                {testMaeImprovement === null ? '—' : `${Number(testMaeImprovement) >= 0 ? `+${testMaeImprovement}` : testMaeImprovement}% MAE Cut`}
              </span>
            </div>

            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted-foreground border-b border-border text-left">
                  <th className="pb-2">Metric</th>
                  <th className="pb-2 text-right">Naive Baseline</th>
                  <th className="pb-2 text-right">XGBoost ML</th>
                  <th className="pb-2 text-right">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                <tr>
                  <td className="py-2.5 font-sans text-foreground/85">
                    MAE <span className="text-[10px] text-muted-foreground font-mono">(lower is better)</span>
                  </td>
                  <td className="py-2.5 text-right text-foreground/85">{testBase ? testBase.mae.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right font-bold text-emerald-700">{testXgb ? testXgb.mae.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right text-emerald-700">
                    {testBase && testXgb ? `${(((testBase.mae - testXgb.mae) / testBase.mae) * 100) >= 0 ? '+' : ''}${(((testBase.mae - testXgb.mae) / testBase.mae) * 100).toFixed(2)}%` : '—'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-foreground/85">
                    RMSE <span className="text-[10px] text-muted-foreground font-mono">(lower is better)</span>
                  </td>
                  <td className="py-2.5 text-right text-foreground/85">{testBase ? testBase.rmse.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right font-bold text-primary">{testXgb ? testXgb.rmse.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {testBase && testXgb ? `${(((testBase.rmse - testXgb.rmse) / testBase.rmse) * 100).toFixed(2)}%` : '—'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 font-sans text-foreground/85">
                    R² Score <span className="text-[10px] text-muted-foreground font-mono">(higher is better)</span>
                  </td>
                  <td className="py-2.5 text-right text-foreground/85">{testBase ? testBase.r2.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right font-bold text-primary">{testXgb ? testXgb.r2.toFixed(4) : '—'}</td>
                  <td className="py-2.5 text-right text-muted-foreground">
                    {testBase && testXgb ? `${(((testXgb.r2 - testBase.r2) / testBase.r2) * 100).toFixed(2)}%` : '—'}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-[11px] text-muted-foreground leading-relaxed bg-muted/40 p-3 rounded-xl border border-border">
              {testBase && testXgb ? (
                <>
                  <strong>Empirical Generalization ({testCount} records):</strong> On the unseen test holdout split, XGBoost achieves {testXgb.mae.toFixed(2)} MAE vs Naive Persistence {testBase.mae.toFixed(2)} ({testMaeImprovement}% difference), with RMSE {testXgb.rmse.toFixed(2)} vs {testBase.rmse.toFixed(2)} and R² {testXgb.r2.toFixed(3)} vs {testBase.r2.toFixed(3)}.
                </>
              ) : (
                'Live test holdout metrics will populate once evaluation artifacts are returned by the backend.'
              )}
            </p>
          </div>
        </div>

        {/* Feature Engineering Vector Table */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <div>
              <h4 className="font-bold text-foreground text-sm">Feature Engineering Vector (11 Regressors)</h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">Strictly constructed from historical observations up to T-1 to prevent data leakage.</p>
            </div>
            <span className="text-xs font-mono text-muted-foreground">Continuous Weekly Grid</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="pb-2 font-semibold">Feature Name</th>
                  <th className="pb-2 font-semibold">Family</th>
                  <th className="pb-2 font-semibold">Observation Depth</th>
                  <th className="pb-2 font-semibold font-mono">Formula</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {featuresList.map((f, i) => (
                  <tr key={i} className="hover:bg-card">
                    <td className="py-2 font-mono font-semibold text-primary">{f.name}</td>
                    <td className="py-2 text-foreground/85">{f.type}</td>
                    <td className="py-2 text-muted-foreground">{f.window}</td>
                    <td className="py-2 font-mono text-amber-700/90">{f.formula}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Academic Defense Q&A Guide */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border">
            <HelpCircle className="w-5 h-5 text-amber-700" />
            <h4 className="font-bold text-foreground text-sm">Technical Evaluator & Academic Defense Guide</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-muted/40 rounded-xl border border-border space-y-1.5">
              <div className="font-bold text-amber-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-700 flex items-center justify-center text-[10px] font-mono">Q1</span>
                Why are units expressed in Physical Items rather than Dollars?
              </div>
              <p className="text-foreground/85 leading-relaxed text-[11px]">
                Warehouse logistics (pallet racks, shelf capacity, freight bins) is constrained by physical item volumes, not revenue. A \$5,000 diamond ring takes the same physical space as a \$5 battery. Forecasting physical items directly matches warehouse constraint modeling.
              </p>
            </div>

            <div className="p-4 bg-muted/40 rounded-xl border border-border space-y-1.5">
              <div className="font-bold text-amber-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-700 flex items-center justify-center text-[10px] font-mono">Q2</span>
                Why is ML trained at Category level rather than individual SKU level?
              </div>
              <p className="text-foreground/85 leading-relaxed text-[11px]">
                Empirical investigation reveals extreme sparsity in the Olist catalog: 55% of products (18,117 SKUs) have only 1 order across 2 years, with an average of 3.4 orders per SKU. Training regression trees directly on 32,951 sparse series causes catastrophic overfitting and zero-inflation. Category aggregation creates stable, continuous demand series.
              </p>
            </div>

            <div className="p-4 bg-muted/40 rounded-xl border border-border space-y-1.5">
              <div className="font-bold text-amber-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-700 flex items-center justify-center text-[10px] font-mono">Q3</span>
                What does MAE Reduction mean, and why is it preferred over raw % Accuracy?
              </div>
              <p className="text-foreground/85 leading-relaxed text-[11px]">
                Mean Absolute Error measures the average unit discrepancy between forecast and reality. In the full holdout evaluation (770 unseen records), naive persistence achieves an MAE of 9.46 units, while XGBoost achieves 9.43 units—a marginal error reduction of +0.4%. We do not label this as "% accuracy" because regression metrics lack a fixed upper percentage bound, and on quadratic RMSE (18.60 vs 17.99), the naive baseline remains superior.
              </p>
            </div>

            <div className="p-4 bg-muted/40 rounded-xl border border-border space-y-1.5">
              <div className="font-bold text-amber-700 flex items-center gap-1.5">
                <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-700 flex items-center justify-center text-[10px] font-mono">Q4</span>
                How does this forecast trigger automated Rule B inventory reorders?
              </div>
              <p className="text-foreground/85 leading-relaxed text-[11px]">
                The forecast feeds directly into the Dependency Engine. When projected customer demand during supplier lead time (Demand × Lead Time) plus safety buffer exceeds available warehouse stock, the system automatically creates a replenishment recommendation for manager review.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ----------------------------------------------------
  // MAIN COMPONENT RENDER
  // ----------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Top Workspace Header */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-500/10 text-primary border border-sky-500/20">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground tracking-tight">Demand Intelligence Workspace</h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Predictive machine-learning forecasts, category trend velocity, product stockout risk exploration, and replenishment analytics.
                </p>
              </div>
            </div>
          </div>

          {/* Mode Controls & Horizon Selection */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Mode Selector */}
            <div className="bg-muted/40 p-1 rounded-xl border border-border flex items-center text-xs font-semibold">
              <button
                onClick={() => {
                  setForecastMode('historical');
                  const histRun = executions.find(e => e.data_provenance !== 'OPERATIONAL' && (!e.pipeline_name || !e.pipeline_name.includes('Operational')));
                  if (histRun) setSelectedExecId(histRun.execution_id);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  forecastMode === 'historical'
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Historical Evaluation
              </button>
              <button
                onClick={() => {
                  setForecastMode('future');
                  const opRun = executions.find(e => e.data_provenance === 'OPERATIONAL' || (e.pipeline_name && e.pipeline_name.includes('Operational')));
                  if (opRun) setSelectedExecId(opRun.execution_id);
                }}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  forecastMode === 'future'
                    ? 'bg-emerald-500 text-foreground font-bold shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Future Forecasting (Operational)
              </button>
            </div>

            {/* Horizon Filter (7d, 14d, full) */}
            <div className="bg-muted/40 p-1 rounded-xl border border-border flex items-center text-xs font-semibold">
              <button
                onClick={() => setHorizonFilter('7d')}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${
                  horizonFilter === '7d'
                    ? 'bg-card text-foreground font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="7-Day Horizon (1 Week)"
              >
                7 Days
              </button>
              <button
                onClick={() => setHorizonFilter('14d')}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${
                  horizonFilter === '14d'
                    ? 'bg-card text-foreground font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="14-Day Horizon (2 Weeks)"
              >
                14 Days
              </button>
              <button
                onClick={() => setHorizonFilter('all')}
                className={`px-2.5 py-1.5 rounded-lg transition-all ${
                  horizonFilter === 'all'
                    ? 'bg-card text-foreground font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
                title="Full Evaluation Horizon (14 Weeks)"
              >
                Full Horizon
              </button>
            </div>

            {/* Execution Picker Dropdown */}
            {executions.length > 0 && (
              <select
                value={selectedExecId || ''}
                onChange={(e) => setSelectedExecId(Number(e.target.value))}
                className="bg-muted/40 text-foreground border border-border rounded-xl px-3 py-1.5 text-xs font-mono focus:outline-none focus:border-sky-500"
              >
                {executions.map(ex => (
                  <option key={ex.execution_id} value={ex.execution_id}>
                    Run #{ex.execution_id} [{(ex.data_provenance || (ex.pipeline_name?.includes('Operational') ? 'OPERATIONAL' : 'HISTORICAL'))}] ({ex.pipeline_name} - {ex.status})
                  </option>
                ))}
              </select>
            )}

            {/* Refresh button */}
            <button
              onClick={() => {
                fetchExecutions();
                fetchTrends();
                fetchProducts();
              }}
              className="p-2 rounded-xl bg-card text-foreground/85 hover:text-foreground hover:bg-muted transition-colors"
              title="Refresh Forecast Data"
            >
              <RefreshCw className={`w-4 h-4 ${loadingTrends || loadingProducts ? 'animate-spin text-primary' : ''}`} />
            </button>
          </div>
        </div>

        {/* Provenance and Data Boundary Banner */}
        <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between text-xs text-muted-foreground gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>
              <strong>Data Provenance:</strong>{' '}
              {forecastMode === 'historical'
                ? 'Historical Model Evaluation (2018 Olist Holdout Partition, 70 Categories, Weekly Item Counts)'
                : 'Forward Operational Projection (Next 7–14 Days derived from active XGBoost Regressor)'}
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
            <span>Period: {kpiData.forecastPeriodLabel}</span>
            <span>•</span>
            <span>Model: XGBoost (v1.0)</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs: Business Overview vs Technical Analysis */}
      <div className="flex items-center justify-between border-b border-border pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('business')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'business'
                ? 'bg-card text-foreground shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <BarChart2 className="w-4 h-4 text-primary" />
            Business Overview
          </button>
          <button
            onClick={() => setActiveTab('technical')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              activeTab === 'technical'
                ? 'bg-card text-foreground shadow-sm border border-border'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Cpu className="w-4 h-4 text-emerald-700" />
            Technical Analysis & ML Verification
          </button>
        </div>

        {onNavigateInventory && (
          <button
            onClick={onNavigateInventory}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sky-500/10 text-primary border border-sky-500/20 hover:bg-sky-500/20 transition-all"
          >
            <span>Open Replenishment Planning</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* ERROR BANNER */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-destructive text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-muted-foreground hover:text-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB CONTENT: BUSINESS OVERVIEW */}
      {forecastMode === 'future' && (
        <div className={`p-5 rounded-2xl border ${trendsData?.data_provenance === 'OPERATIONAL' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800' : 'bg-amber-500/10 border-amber-500/30 text-amber-800'} space-y-2`}>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${trendsData?.data_provenance === 'OPERATIONAL' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            <h4 className="font-bold text-sm text-foreground">
              {trendsData?.data_provenance === 'OPERATIONAL'
                ? 'Operational Forward Forecasting Active'
                : 'Awaiting Operational Forecast Runs'}
            </h4>
          </div>
          <p className="text-xs leading-relaxed opacity-90">
            {trendsData?.data_provenance === 'OPERATIONAL'
              ? `Displaying genuine forward demand projections (7-Day W+1 and 14-Day W+2) generated by the operational pipeline using the active XGBoost regressor model. In accordance with SupplySense Data Integrity Rules, predictions are strictly decoupled from historical holdouts.`
              : `Forward-looking future demand projection is awaiting operational orders. Ingest orders via POST /api/observability/orders or the simulator to automatically trigger operational feature generation and forward demand forecasting.`}
          </p>
        </div>
      )}

      {activeTab === 'business' && (
        <div className="space-y-6">
          {/* SECTION 1: DEMAND INTELLIGENCE OVERVIEW (KPI CARDS) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* KPI 1: Growing Categories */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Growing Categories</span>
                <span className="p-1 rounded bg-emerald-500/10 text-emerald-700">
                  <TrendingUp className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-mono text-emerald-700">{kpiData.growingCount}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 truncate" title={`Top: ${kpiData.topGainer}`}>
                  Top: <strong className="text-foreground">{kpiData.topGainer}</strong> (+{kpiData.topGainerPct}%)
                </div>
              </div>
            </div>

            {/* KPI 2: Declining Categories */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Declining Categories</span>
                <span className="p-1 rounded bg-rose-500/10 text-destructive">
                  <TrendingDown className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-mono text-destructive">{kpiData.decliningCount}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 truncate" title={`Top: ${kpiData.topDecliner}`}>
                  Top: <strong className="text-foreground">{kpiData.topDecliner}</strong> ({kpiData.topDeclinerPct}%)
                </div>
              </div>
            </div>

            {/* KPI 3: High-Demand Products / Category */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Top Volume Category</span>
                <span className="p-1 rounded bg-sky-500/10 text-primary">
                  <BarChart2 className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-mono text-primary">{kpiData.highDemandVolume.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 truncate" title={kpiData.highDemandCategory}>
                  {kpiData.highDemandCategory.replace(/_/g, ' ')}
                </div>
              </div>
            </div>

            {/* KPI 4: Potential Stockout Risks */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Stockout Risks</span>
                <span className="p-1 rounded bg-amber-500/10 text-amber-700">
                  <AlertTriangle className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-mono text-amber-700">{kpiData.stockoutRiskCount}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">
                  Stock below lead-time demand
                </div>
              </div>
            </div>

            {/* KPI 5: Total Forecasted Demand */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Total Demand</span>
                <span className="p-1 rounded bg-indigo-500/10 text-primary">
                  <Package className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <div className="text-2xl font-bold font-mono text-foreground">{kpiData.totalForecastDemand.toLocaleString()}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">Physical Customer Items</div>
              </div>
            </div>

            {/* KPI 6: Forecast Period */}
            <div className="bg-card border border-border rounded-xl p-4 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-muted-foreground text-xs">
                <span>Forecast Horizon</span>
                <span className="p-1 rounded bg-card text-muted-foreground">
                  <Calendar className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="mt-2">
                <div className="text-sm font-bold text-foreground truncate">{horizonFilter === '7d' ? '7 Days' : horizonFilter === '14d' ? '14 Days' : '14 Weeks'}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5 truncate">{kpiData.forecastPeriodLabel}</div>
              </div>
            </div>
          </div>

          {/* SECTION 2: AUTOMATED BUSINESS INSIGHTS */}
          <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-700" />
                <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Automated Demand Insights</h3>
              </div>
              <span className="text-[11px] text-muted-foreground font-mono">Real ML Metrics • Evidence-Based</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {dynamicInsights.map((ins, i) => (
                <div key={i} className="p-3.5 bg-muted/40 rounded-xl border border-border flex flex-col justify-between space-y-2">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${ins.badgeColor}`}>
                      {ins.badge}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-foreground/85">{ins.metric}</span>
                  </div>
                  <p className="text-xs text-foreground/85 leading-relaxed">{ins.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 3: CATEGORY DEMAND FORECASTING (MAIN VISUALIZATION) */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <span>Category Demand Forecasting</span>
                  <span className="text-xs font-mono font-normal text-muted-foreground">
                    (Solid: Forecast • Dashed: Actual Historical)
                  </span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Interactive multi-category comparison. Select any category below to compare demand trajectories.
                </p>
              </div>

              {/* Chart Controls: Toggle Actuals & Presets */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowActuals(!showActuals)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    showActuals
                      ? 'bg-card border-border text-foreground'
                      : 'bg-muted/40 border-border text-muted-foreground'
                  }`}
                >
                  {showActuals ? <Eye className="w-3.5 h-3.5 text-primary" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{showActuals ? 'Actual Demand Visible' : 'Actual Demand Hidden'}</span>
                </button>

                <div className="h-4 w-[1px] bg-card hidden sm:block"></div>

                <button
                  onClick={handleSelectTop5}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-card text-foreground/85 hover:text-foreground border border-border hover:bg-muted transition-all"
                >
                  Top 5 Demand
                </button>

                <button
                  onClick={handleSelectTop10}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-card text-foreground/85 hover:text-foreground border border-border hover:bg-muted transition-all"
                >
                  Top 6 Compare
                </button>

                <button
                  onClick={handleClearCategories}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-muted/40 text-muted-foreground hover:text-foreground border border-border transition-all"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Category Selector Chips & Search */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Select Categories to Plot ({selectedCategories.length} of 6 active):
                </span>
                <div className="relative w-48 sm:w-64">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                    placeholder="Search 70 categories..."
                    className="w-full bg-muted/40 border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Scrollable Chips */}
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-muted/40 rounded-xl border border-border">
                {trendsData?.available_categories
                  ?.filter(c =>
                    !categorySearch ||
                    c.category.toLowerCase().includes(categorySearch.toLowerCase()) ||
                    (c.english_name && c.english_name.toLowerCase().includes(categorySearch.toLowerCase()))
                  )
                  .map((cat, idx) => {
                    const isSelected = selectedCategories.includes(cat.category);
                    const colorIdx = selectedCategories.indexOf(cat.category);
                    const activeColor = colorIdx >= 0 ? CATEGORY_COLORS[colorIdx % CATEGORY_COLORS.length] : null;

                    return (
                      <button
                        key={cat.category}
                        onClick={() => handleToggleCategory(cat.category)}
                        style={isSelected ? { borderColor: activeColor, backgroundColor: `${activeColor}15` } : {}}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${
                          isSelected
                            ? 'text-foreground font-bold'
                            : 'bg-card border-border text-muted-foreground hover:text-foreground hover:border-border'
                        }`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: activeColor || '#64748b' }}
                        ></span>
                        <span>{cat.english_name ? cat.english_name.replace(/_/g, ' ') : cat.category}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Recharts Chart Area */}
            <div className="h-80 w-full pt-2">
              {loadingTrends ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-xs gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                  <span>Loading category forecast trajectories...</span>
                </div>
              ) : fullChartTrends.length === 0 ? (
                <div className="h-full flex items-center justify-center text-muted-foreground text-xs">
                  No forecast observations found for this horizon.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={fullChartTrends}
                    margin={{ top: 15, right: 30, left: 30, bottom: 40 }}
                  >
                    {/* Horizon Focus Window Reference Area (Issue 3) */}
                    {horizonFocusArea && (
                      <ReferenceArea
                        x1={horizonFocusArea.x1}
                        x2={horizonFocusArea.x2}
                        fill="#2563eb"
                        fillOpacity={0.12}
                        stroke="#2563eb"
                        strokeOpacity={0.4}
                        strokeDasharray="3 3"
                        label={{
                          value: horizonFocusArea.label,
                          fill: '#2563eb',
                          fontSize: 10,
                          position: 'insideTopRight'
                        }}
                      />
                    )}
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="week_label"
                      stroke="#cbd5e1"
                      tick={{ fill: '#475569', fontSize: 11 }}
                      dy={10}
                      label={{
                        value: 'Timeline (ISO Evaluation Weeks)',
                        position: 'insideBottom',
                        offset: -20,
                        fill: '#475569',
                        fontSize: 11
                      }}
                    />
                    <YAxis
                      stroke="#cbd5e1"
                      tick={{ fill: '#475569', fontSize: 11 }}
                      width={65}
                      tickFormatter={(v) => `${v} u`}
                      label={{
                        value: 'Physical Demand (units/week)',
                        angle: -90,
                        position: 'insideLeft',
                        fill: '#475569',
                        fontSize: 11,
                        offset: -10
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '0.5rem',
                        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                        fontSize: '12px',
                        color: '#0f172a'
                      }}
                      formatter={(val, name) => {
                        const isActual = name.endsWith('_actual');
                        const rawCat = isActual ? name.replace('_actual', '') : name;
                        const matchCat = trendsData?.available_categories?.find(c => c.category === rawCat);
                        const label = matchCat?.english_name ? matchCat.english_name.replace(/_/g, ' ') : rawCat;
                        return [`${val} units/wk`, isActual ? `${label} (Actual)` : `${label} (Forecast)`];
                      }}
                    />
                    <Legend
                      verticalAlign="top"
                      height={36}
                      formatter={(name) => {
                        const isActual = name.endsWith('_actual');
                        const rawCat = isActual ? name.replace('_actual', '') : name;
                        const matchCat = trendsData?.available_categories?.find(c => c.category === rawCat);
                        const label = matchCat?.english_name ? matchCat.english_name.replace(/_/g, ' ') : rawCat;
                        return (
                          <span className="text-xs text-foreground/85 font-sans">
                            {label} {isActual ? '(Actual)' : '(Forecast)'}
                          </span>
                        );
                      }}
                    />

                    {/* Render Predicted Lines (Solid) */}
                    {selectedCategories.map((cKey, idx) => {
                      const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
                      return (
                        <Line
                          key={cKey}
                          type="monotone"
                          dataKey={cKey}
                          name={cKey}
                          stroke={color}
                          strokeWidth={2.5}
                          dot={{ r: 3, fill: color }}
                          activeDot={{ r: 5 }}
                        />
                      );
                    })}

                    {/* Render Ground Truth Actual Lines (Dashed) */}
                    {showActuals && selectedCategories.map((cKey, idx) => {
                      const color = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
                      return (
                        <Line
                          key={`${cKey}_actual`}
                          type="monotone"
                          dataKey={`${cKey}_actual`}
                          name={`${cKey}_actual`}
                          stroke={color}
                          strokeWidth={1.8}
                          strokeDasharray="4 4"
                          dot={{ r: 2.5, fill: color, strokeDasharray: 'none' }}
                        />
                      );
                    })}
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* SECTION 4: CATEGORY PERFORMANCE RANKING */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-border gap-2">
              <div>
                <h3 className="text-base font-bold text-foreground">Category Performance & Velocity Ranking</h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Comparative demand growth across the selected horizon. Click any category to explore associated SKU-level products.
                </p>
              </div>
              <span className="text-xs font-mono text-muted-foreground">
                {categoryRanking.length} Categories Analyzed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="text-muted-foreground border-b border-border">
                    <th className="pb-3 font-semibold">Category Name</th>
                    <th className="pb-3 font-semibold text-right">Horizon Demand</th>
                    <th className="pb-3 font-semibold text-right">Avg Weekly</th>
                    <th className="pb-3 font-semibold text-right">Demand Velocity</th>
                    <th className="pb-3 font-semibold text-center">Status</th>
                    <th className="pb-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {categoryRanking.slice(0, 10).map((cat, i) => {
                    const isSelected = selectedCategories.includes(cat.category);
                    return (
                      <tr key={cat.category} className="hover:bg-card transition-colors">
                        <td className="py-3 font-medium text-foreground flex items-center gap-2">
                          <span className="w-5 h-5 rounded-full bg-card text-muted-foreground flex items-center justify-center text-[10px] font-mono">
                            {i + 1}
                          </span>
                          <div>
                            <div className="font-semibold text-foreground">{cat.english_name.replace(/_/g, ' ')}</div>
                            <div className="text-[10px] text-muted-foreground font-mono">{cat.category}</div>
                          </div>
                        </td>
                        <td className="py-3 text-right font-mono font-bold text-foreground">
                          {cat.total_demand.toLocaleString()} units
                        </td>
                        <td className="py-3 text-right font-mono text-muted-foreground">
                          {cat.avg_demand} u/wk
                        </td>
                        <td className="py-3 text-right font-mono font-bold">
                          {cat.direction === 'GROWING' && cat.pct_change !== null ? (
                            <span className="text-emerald-700 flex items-center justify-end gap-1">
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              +{cat.pct_change}%
                            </span>
                          ) : cat.direction === 'DECLINING' && cat.pct_change !== null ? (
                            <span className="text-destructive flex items-center justify-end gap-1">
                              <ArrowDownRight className="w-3.5 h-3.5" />
                              {cat.pct_change}%
                            </span>
                          ) : cat.direction === 'STABLE' && cat.pct_change !== null ? (
                            <span className="text-muted-foreground flex items-center justify-end gap-1">
                              <Minus className="w-3 h-3" />
                              {cat.pct_change}%
                            </span>
                          ) : (
                            <span className="text-muted-foreground font-mono flex items-center justify-end text-xs">
                              N/A
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                            cat.direction === 'GROWING'
                              ? 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30'
                              : cat.direction === 'DECLINING'
                              ? 'bg-rose-500/10 text-destructive border-rose-500/30'
                              : cat.direction === 'STABLE'
                              ? 'bg-card text-muted-foreground border-border'
                              : 'bg-card text-muted-foreground border-border'
                          }`}>
                            {cat.direction}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleDrillCategory(cat.category)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-500/10 text-primary hover:bg-sky-500/20 border border-sky-500/20 transition-all flex items-center gap-1 ml-auto"
                          >
                            <span>Explore SKUs</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 5: PRODUCT-LEVEL DEMAND & INVENTORY EXPLORATION */}
          <div id="product-exploration-section" className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 border-b border-border gap-3">
              <div>
                <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                  <Package className="w-4 h-4 text-primary" />
                  <span>Product-Level Demand Exploration & Stockout Risk</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Inspect individual product inventory, historical sales volumes, and empirical category demand shares.
                </p>
              </div>

              {/* Exploration Filters */}
              <div className="flex flex-wrap items-center gap-2.5">
                {/* Search */}
                <div className="relative w-48 sm:w-56">
                  <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => {
                      setProductSearch(e.target.value);
                      setProductPage(0);
                    }}
                    placeholder="Search SKU or Category..."
                    className="w-full bg-muted/40 border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-sky-500"
                  />
                </div>

                {/* Category Dropdown */}
                <select
                  value={productsCategoryFilter}
                  onChange={(e) => {
                    setProductsCategoryFilter(e.target.value);
                    setProductPage(0);
                  }}
                  className="bg-muted/40 text-foreground border border-border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-sky-500"
                >
                  <option value="ALL">All Categories</option>
                  {trendsData?.available_categories?.map(c => (
                    <option key={c.category} value={c.category}>
                      {c.english_name ? c.english_name.replace(/_/g, ' ') : c.category}
                    </option>
                  ))}
                </select>

                {/* Sort dropdown */}
                <select
                  value={productSortBy}
                  onChange={(e) => {
                    setProductSortBy(e.target.value);
                    setProductPage(0);
                  }}
                  className="bg-muted/40 text-foreground border border-border rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-sky-500"
                >
                  <option value="demand">Sort by Sales Demand</option>
                  <option value="stock">Sort by Available Stock</option>
                  <option value="risk">Sort by Stockout Risk</option>
                  <option value="name">Sort by SKU ID</option>
                </select>

                {/* Page Size */}
                <select
                  value={productPageSize}
                  onChange={(e) => {
                    setProductPageSize(Number(e.target.value));
                    setProductPage(0);
                  }}
                  className="bg-muted/40 text-foreground border border-border rounded-xl px-2.5 py-1.5 text-xs focus:outline-none focus:border-sky-500 font-mono"
                >
                  <option value="10">10 / page</option>
                  <option value="25">25 / page</option>
                  <option value="50">50 / page</option>
                </select>
              </div>
            </div>

            {/* Invariant Disclosure Banner */}
            <div className="bg-muted/40 p-3 rounded-xl border border-border text-[11px] text-muted-foreground flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-primary shrink-0" />
                <span>
                  <strong>Product Integrity Rule:</strong> Machine learning forecasts are generated at the <strong>Category Level</strong>. Product rows display actual verified order counts and operational inventory. Estimated weekly demand reflects empirical category volume contribution without fabricating false SKU ML models.
                </span>
              </div>
            </div>

            {/* Products Table */}
            <div className="overflow-x-auto">
              {loadingProducts ? (
                <div className="py-12 flex items-center justify-center text-muted-foreground text-xs gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-primary" />
                  <span>Loading product demand & inventory data...</span>
                </div>
              ) : productsData?.items?.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground text-xs">
                  No matching products found for the selected category or search filter.
                </div>
              ) : (
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="text-muted-foreground border-b border-border">
                      <th className="pb-3 font-semibold">SKU Identifier</th>
                      <th className="pb-3 font-semibold">Category</th>
                      <th className="pb-3 font-semibold text-right">Historical Sales</th>
                      <th className="pb-3 font-semibold text-right">Est. Weekly Demand</th>
                      <th className="pb-3 font-semibold text-right">Available Stock</th>
                      <th className="pb-3 font-semibold text-right">Stock Coverage</th>
                      <th className="pb-3 font-semibold text-center">Stockout Risk</th>
                      <th className="pb-3 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-sans">
                    {productsData.items.map((prod) => (
                      <tr key={prod.sku} className="hover:bg-card transition-colors">
                        <td className="py-3 font-mono font-medium text-primary">
                          <button
                            onClick={() => handleOpenProductDetail(prod.sku)}
                            className="hover:underline flex items-center gap-1.5 text-left"
                            title={`Inspect SKU: ${prod.sku}`}
                          >
                            <span>{prod.sku.slice(0, 10)}...</span>
                          </button>
                        </td>
                        <td className="py-3 text-foreground/85">
                          {prod.category_english ? prod.category_english.replace(/_/g, ' ') : prod.category}
                        </td>
                        <td className="py-3 text-right font-mono font-bold text-foreground">
                          {prod.historical_demand_count} units
                        </td>
                        <td className="py-3 text-right font-mono text-foreground/85">
                          {prod.estimated_weekly_demand} u/wk
                          {prod.historical_share_pct > 0 && (
                            <span className="text-[10px] text-muted-foreground block">
                              ({prod.historical_share_pct}% of cat)
                            </span>
                          )}
                        </td>
                        <td className="py-3 text-right font-mono font-bold">
                          <span className={prod.available_quantity < prod.reorder_threshold ? 'text-destructive' : 'text-foreground'}>
                            {prod.available_quantity}
                          </span>
                          <span className="text-[10px] text-muted-foreground block">
                            (Thresh: {prod.reorder_threshold})
                          </span>
                        </td>
                        <td className="py-3 text-right font-mono">
                          {prod.stock_coverage_days < 900 ? (
                            <span className={prod.stock_coverage_days < 7 ? 'text-destructive font-bold' : prod.stock_coverage_days < 14 ? 'text-amber-700' : 'text-foreground/85'}>
                              {prod.stock_coverage_days} days
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Ample</span>
                          )}
                        </td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            prod.stockout_risk === 'CRITICAL_STOCKOUT'
                              ? 'bg-rose-500/20 text-destructive border-rose-500/40'
                              : prod.stockout_risk === 'HIGH_RISK'
                              ? 'bg-rose-500/10 text-destructive border-rose-500/30'
                              : prod.stockout_risk === 'MODERATE_RISK'
                              ? 'bg-amber-500/10 text-amber-700 border-amber-500/30'
                              : 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30'
                          }`}>
                            {prod.stockout_risk.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => handleOpenProductDetail(prod.sku)}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-card text-foreground/85 hover:text-foreground hover:bg-muted transition-all"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between pt-3 border-t border-border text-xs text-muted-foreground gap-3">
              <div>
                Showing page <strong>{productPage + 1}</strong> of{' '}
                <strong>{Math.ceil(productsData.total_count / productPageSize) || 1}</strong> ({productsData.total_count} products)
              </div>
              <div className="flex items-center gap-2">
                <button
                  disabled={productPage === 0 || loadingProducts}
                  onClick={() => setProductPage(prev => Math.max(0, prev - 1))}
                  className="px-3 py-1.5 rounded-lg bg-card text-foreground/85 hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  disabled={(productPage + 1) * productPageSize >= productsData.total_count || loadingProducts}
                  onClick={() => setProductPage(prev => prev + 1)}
                  className="px-3 py-1.5 rounded-lg bg-card text-foreground/85 hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: TECHNICAL ANALYSIS */}
      {activeTab === 'technical' && renderTechnicalTab()}

      {/* SECTION 6: INDIVIDUAL PRODUCT DETAILS MODAL */}
      {selectedProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-muted/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-border rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-bold text-foreground">Product Demand & Stock Profile</h3>
                </div>
                <div className="text-xs font-mono text-muted-foreground mt-1 flex items-center gap-2">
                  <span>SKU: {selectedProductModal}</span>
                  <span>•</span>
                  <span>Category: {productDetailData?.category_english || 'Loading...'}</span>
                </div>
              </div>
              <button
                onClick={handleCloseProductDetail}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingProductDetail ? (
              <div className="py-16 flex items-center justify-center text-muted-foreground text-xs gap-2">
                <RefreshCw className="w-5 h-5 animate-spin text-primary" />
                <span>Loading product metrics and historical timeseries...</span>
              </div>
            ) : productDetailData ? (
              <div className="space-y-5">
                {/* 4 Stat Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-muted/40 p-3 rounded-xl border border-border">
                    <div className="text-muted-foreground">Available Stock</div>
                    <div className="text-xl font-bold font-mono text-foreground mt-1">
                      {productDetailData.inventory.available_quantity} units
                    </div>
                    <div className="text-[10px] text-muted-foreground">On-Hand: {productDetailData.inventory.on_hand_quantity}</div>
                  </div>

                  <div className="bg-muted/40 p-3 rounded-xl border border-border">
                    <div className="text-muted-foreground">Historical Sales</div>
                    <div className="text-xl font-bold font-mono text-primary mt-1">
                      {productDetailData.historical_sales.total_orders} orders
                    </div>
                    <div className="text-[10px] text-muted-foreground">Across {productDetailData.historical_sales.active_weeks} active weeks</div>
                  </div>

                  <div className="bg-muted/40 p-3 rounded-xl border border-border">
                    <div className="text-muted-foreground">Stock Coverage</div>
                    <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
                      {productDetailData.stock_coverage.coverage_days < 900 ? `${productDetailData.stock_coverage.coverage_days} days` : 'Ample'}
                    </div>
                    <div className="text-[10px] text-muted-foreground">Lead time: {productDetailData.supplier.lead_time_days} days</div>
                  </div>

                  <div className="bg-muted/40 p-3 rounded-xl border border-border">
                    <div className="text-muted-foreground">Stockout Risk</div>
                    <div className="mt-1">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide border ${
                        productDetailData.stockout_risk === 'CRITICAL_STOCKOUT' || productDetailData.stockout_risk === 'HIGH_RISK'
                          ? 'bg-rose-500/20 text-destructive border-rose-500/40'
                          : productDetailData.stockout_risk === 'MODERATE_RISK'
                          ? 'bg-amber-500/20 text-amber-700 border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-700 border-emerald-500/40'
                      }`}>
                        {productDetailData.stockout_risk.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-1">
                      {productDetailData.inventory.available_quantity < productDetailData.inventory.reorder_threshold ? 'Below Reorder Thresh' : 'Stock Sufficient'}
                    </div>
                  </div>
                </div>

                {/* Product Historical Weekly Sales Chart */}
                <div className="bg-muted/40 p-4 rounded-xl border border-border space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-foreground">Historical Delivered Weekly Sales Series</span>
                    <span className="text-muted-foreground font-mono text-[11px]">Physical Customer Units</span>
                  </div>
                  <div className="h-44 w-full">
                    {productDetailData.historical_sales.timeseries.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-muted-foreground text-xs">
                        No delivered orders recorded in Olist history for this SKU.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={productDetailData.historical_sales.timeseries.slice(-16)}
                          margin={{ top: 10, right: 16, left: 12, bottom: 28 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis
                            dataKey="week_start"
                            stroke="#cbd5e1"
                            tick={{ fill: '#475569', fontSize: 10 }}
                            tickFormatter={(v) => v.slice(5)}
                            label={{ value: 'Week Start (MM-DD)', position: 'insideBottom', offset: -16, fill: '#475569', fontSize: 10 }}
                          />
                          <YAxis
                            stroke="#cbd5e1"
                            tick={{ fill: '#475569', fontSize: 10 }}
                            width={52}
                            label={{ value: 'Units', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, offset: -2 }}
                          />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.5rem', fontSize: '11px' }}
                            formatter={(v) => [`${v} units`, 'Delivered Orders']}
                          />
                          <Bar dataKey="demand" fill="#2563eb" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                {/* Inventory & Supplier Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="bg-muted/40 p-3.5 rounded-xl border border-border space-y-2">
                    <div className="font-bold text-foreground/85">Inventory Thresholds & Location</div>
                    <div className="space-y-1 font-mono text-muted-foreground text-[11px]">
                      <div className="flex justify-between">
                        <span>Warehouse:</span>
                        <span className="text-foreground">{productDetailData.inventory.warehouse_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reorder Threshold:</span>
                        <span className="text-foreground">{productDetailData.inventory.reorder_threshold} units</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Safety Buffer:</span>
                        <span className="text-foreground">{productDetailData.inventory.safety_stock_buffer} units</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Reserved for Orders:</span>
                        <span className="text-foreground">{productDetailData.inventory.reserved_quantity} units</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-muted/40 p-3.5 rounded-xl border border-border space-y-2">
                    <div className="font-bold text-foreground/85">Supplier Sourcing Specifications</div>
                    <div className="space-y-1 font-mono text-muted-foreground text-[11px]">
                      <div className="flex justify-between">
                        <span>Assigned Supplier:</span>
                        <span className="text-foreground">{productDetailData.supplier.supplier_id || 'Primary Catalog'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Lead Time:</span>
                        <span className="text-foreground">{productDetailData.supplier.lead_time_days} days ({productDetailData.supplier.lead_time_hours || 72}h)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Min Reorder Qty:</span>
                        <span className="text-foreground">{productDetailData.supplier.min_reorder_quantity || 10} units</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Unit Reorder Cost:</span>
                        <span className="text-foreground">${productDetailData.supplier.unit_reorder_cost || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mathematical Uncertainty Disclosure */}
                <div className="p-3 bg-muted/40 rounded-xl border border-border text-[11px] text-muted-foreground space-y-1">
                  <div className="font-bold text-foreground/85 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-primary" />
                    <span>Model Uncertainty & Granularity Transparency</span>
                  </div>
                  <p className="leading-relaxed">
                    {productDetailData.uncertainty_disclosure}
                  </p>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-border">
                  <div className="text-xs text-muted-foreground">
                    Suggested Reorder:{' '}
                    <strong className="text-foreground font-mono">{productDetailData.replenishment.suggested_quantity} units</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCloseProductDetail}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-card text-foreground/85 hover:text-foreground"
                    >
                      Close
                    </button>
                    {onNavigateInventory && (
                      <button
                        onClick={() => {
                          handleCloseProductDetail();
                          onNavigateInventory();
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-semibold bg-sky-500 text-white hover:bg-sky-400 transition-colors flex items-center gap-1.5"
                      >
                        <span>Review in Replenishment Workflow</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
