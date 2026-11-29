import React, { useState, useMemo } from 'react';
import {
  BarChart2,
  BookOpen,
  DollarSign,
  Layers,
  Package,
  Percent,
  RefreshCw,
  Search,
  ShoppingCart,
  Users,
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
import LoadingSpinner from '../LoadingSpinner';
import EmptyState from '../EmptyState';
import { ProvenanceBadge, TabErrorState } from './DashboardShared';

export default function ProductsTab({ productsData, loading, error, onRetry }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState('total_gmv');
  const [sortAsc, setSortAsc] = useState(false);

  const allCategories = productsData?.ranked_categories || [];
  const top10 = productsData?.top_categories_by_gmv || allCategories.slice(0, 10);
  const topSkusByRevenue = productsData?.top_skus_by_revenue || [];
  const priceTiers = productsData?.price_tiers || [];

  const totalCategories = productsData?.total_categories ?? allCategories.length;
  const totalSkus = productsData?.total_skus ?? 0;
  const totalOrders = productsData?.total_orders ?? 0;
  const totalSellers = productsData?.total_sellers ?? 0;
  const sellerStates = productsData?.seller_states ?? 0;

  const totalGmvSum = useMemo(() => {
    if (productsData?.total_gmv !== undefined && productsData?.total_gmv !== null) {
      return Number(productsData.total_gmv);
    }
    return allCategories.reduce((acc, c) => acc + (Number(c.total_gmv) || 0), 0);
  }, [productsData, allCategories]);

  const totalItemsSold = useMemo(
    () => allCategories.reduce((acc, c) => acc + (Number(c.items_sold) || 0), 0),
    [allCategories]
  );

  const avgUnitPrice = totalItemsSold > 0 ? totalGmvSum / totalItemsSold : 0;

  const top10Gmv = useMemo(() => {
    if (productsData?.top10_gmv !== undefined && productsData?.top10_gmv !== null) {
      return Number(productsData.top10_gmv);
    }
    return top10.reduce((acc, c) => acc + (Number(c.total_gmv) || 0), 0);
  }, [productsData, top10]);

  const top10SharePct = productsData?.top10_share_pct ?? (
    totalGmvSum > 0 ? Math.round((top10Gmv / totalGmvSum) * 1000) / 10 : 0
  );

  const formattedGmvM = totalGmvSum >= 1_000_000
    ? `R$ ${(totalGmvSum / 1_000_000).toFixed(2)}M`
    : `R$ ${Math.round(totalGmvSum).toLocaleString()}`;

  const formattedFullGmv = productsData?.formatted_total_gmv
    || `R$ ${totalGmvSum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const formattedTop10M = top10Gmv >= 1_000_000
    ? `R$ ${(top10Gmv / 1_000_000).toFixed(2)}M`
    : `R$ ${Math.round(top10Gmv).toLocaleString()}`;

  // Filtered & sorted categories for the interactive table
  const filteredCategories = useMemo(() => {
    const list = searchTerm.trim()
      ? allCategories.filter(c => {
          const q = searchTerm.toLowerCase();
          return (
            (c.category_name && c.category_name.toLowerCase().includes(q)) ||
            (c.english_label && c.english_label.toLowerCase().includes(q)) ||
            (c.raw_category && c.raw_category.toLowerCase().includes(q))
          );
        })
      : [...allCategories];

    list.sort((a, b) => {
      const vA = a[sortKey] ?? 0;
      const vB = b[sortKey] ?? 0;
      if (typeof vA === 'string') return sortAsc ? vA.localeCompare(vB) : vB.localeCompare(vA);
      return sortAsc ? vA - vB : vB - vA;
    });
    return list;
  }, [allCategories, searchTerm, sortKey, sortAsc]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  // Category Pie Data (Top 5 + dynamic Remainder)
  const categoryRevenuePieData = useMemo(() => {
    const top5 = top10.slice(0, 5);
    const top5Gmv = top5.reduce((acc, c) => acc + (Number(c.total_gmv) || 0), 0);
    const otherGmv = Math.max(0, totalGmvSum - top5Gmv);
    const remainingCategories = Math.max(0, totalCategories - top5.length);

    const colors = ['#059669', '#2563eb', '#d97706', '#7c3aed', '#ec4899'];
    const slices = top5.map((c, i) => ({
      name: c.english_label || c.category_name,
      value: Math.round(Number(c.total_gmv) || 0),
      color: colors[i] || '#2563eb',
    }));

    if (otherGmv > 0 && remainingCategories > 0) {
      slices.push({
        name: `Other ${remainingCategories} Categories`,
        value: Math.round(otherGmv),
        color: '#475569',
      });
    }
    return slices;
  }, [top10, totalGmvSum, totalCategories]);

  if (loading && !productsData) {
    return <LoadingSpinner message="Loading live product catalog & category revenue intelligence..." />;
  }
  if (error && !productsData) {
    return <TabErrorState domain="Product Catalog & Categories" error={error} onRetry={onRetry} />;
  }
  if (!productsData || (allCategories.length === 0 && top10.length === 0)) {
    return (
      <EmptyState
        title="No product intelligence available"
        description="Category and SKU commercial analytics from MySQL are not available yet."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. TOPIC HEADER STRIP */}
      <div className="bg-card border border-sky-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" />
              <h3 className="text-base font-bold text-foreground uppercase tracking-wider">
                Brazilian E-Commerce Product Catalog &amp; Category Revenue Intelligence
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/30">
                100% REAL MYSQL DATA
              </span>
            </div>
            <p className="text-xs text-foreground/85 mt-1.5 max-w-3xl leading-relaxed">
              Live commercial performance analytics across {totalCategories} product categories and {totalSkus.toLocaleString()} distinct SKUs
              ({formattedGmvM} category GMV across {totalOrders.toLocaleString()} customer orders).
            </p>
          </div>

          {loading && (
            <div className="flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/30 text-primary text-xs font-mono animate-pulse">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Syncing live catalog...</span>
            </div>
          )}
        </div>

        {/* Global Provenance Strip */}
        <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-primary" />
            <span>Catalog Scope: <strong className="text-foreground font-mono">{totalCategories} Active Categories</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-emerald-700" />
            <span>Unique Products: <strong className="text-emerald-700 font-mono">{totalSkus.toLocaleString()} Distinct SKUs</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-amber-700" />
            <span>Marketplace GMV: <strong className="text-amber-700 font-mono">{formattedFullGmv}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShoppingCart className="w-3.5 h-3.5 text-violet-700" />
            <span>Items Sold: <strong className="text-foreground font-mono">{totalItemsSold.toLocaleString()} Physical Items</strong></span>
          </div>
        </div>
      </div>

      {/* 2. TOP 4 METRIC CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <MetricCard
          title="Total Categories"
          value={`${totalCategories} Categories`}
          subtitle="Full Brazilian marketplace"
          icon={Layers}
          color="sky"
        />
        <MetricCard
          title="Catalog Scope"
          value={`${totalSkus.toLocaleString()} SKUs`}
          subtitle="Distinct physical products"
          icon={Package}
          color="emerald"
        />
        <MetricCard
          title="Catalog GMV"
          value={formattedGmvM}
          subtitle="Delivered item transaction value"
          icon={DollarSign}
          color="amber"
        />
        <MetricCard
          title="Avg Unit Price"
          value={`R$ ${avgUnitPrice.toFixed(2)}`}
          subtitle="Mean catalog item ticket"
          icon={Percent}
          color="purple"
        />
      </div>

      {/* SECTION A: CATEGORY CHARTS */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-1 border-b border-border">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-primary" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Category-Level Revenue &amp; Volume Dynamics (Top 10 Sectors)
            </h3>
          </div>
          <ProvenanceBadge label="HISTORICAL" />
        </div>

        {/* Category Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* CATEGORY CHART 1: Top 10 Categories by GMV */}
          <div className="bg-muted border border-border rounded-2xl p-5 lg:col-span-2 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Top 10 Categories by Gross Merchandise Value (GMV in R$)
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Total item revenue aggregated directly from <code className="font-mono text-primary">olist_order_items</code>.
                </p>
              </div>
              <ProvenanceBadge label="HISTORICAL" />
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={top10.map(c => ({
                    name: c.english_label || c.category_name,
                    gmvThousands: Math.round((c.total_gmv || 0) / 1000),
                    itemsSold: c.items_sold,
                    formattedGmv: c.formatted_gmv,
                    rawCategory: c.raw_category,
                  }))}
                  margin={{ top: 10, right: 20, left: 10, bottom: 45 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#475569', fontSize: 10 }}
                    stroke="#e2e8f0"
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    tick={{ fill: '#475569', fontSize: 10 }}
                    stroke="#e2e8f0"
                    label={{ value: 'GMV (R$ Thousands)', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, dy: 60 }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '12px' }}
                    formatter={(_val, _name, item) => [
                      `${item.payload.formattedGmv} (${Number(item.payload.itemsSold || 0).toLocaleString()} items sold)`,
                      'Revenue',
                    ]}
                  />
                  <Bar dataKey="gmvThousands" fill="#2563eb" radius={[6, 6, 0, 0]}>
                    {top10.map((_entry, index) => (
                      <Cell
                        key={`cat-bar-${index}`}
                        fill={index === 0 ? '#059669' : index === 1 ? '#2563eb' : index === 2 ? '#d97706' : '#6366f1'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* CATEGORY CHART 2: Category Revenue Share Donut */}
          <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Category Market Share (GMV)
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Proportion of total {formattedGmvM} marketplace volume.
                </p>
              </div>
              <ProvenanceBadge label="HISTORICAL" />
            </div>

            <div className="h-72">
              {categoryRevenuePieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryRevenuePieData}
                      cx="50%"
                      cy="45%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryRevenuePieData.map((entry, index) => (
                        <Cell key={`slice-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px' }}
                      formatter={(val, name) => {
                        const pct = totalGmvSum > 0 ? Math.round((Number(val) / totalGmvSum) * 100) : 0;
                        return [`R$ ${Number(val).toLocaleString()} (${pct}%)`, name];
                      }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      height={48}
                      iconType="circle"
                      formatter={(val) => <span className="text-[10px] text-foreground/85 capitalize">{val}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No category share data" description="Unable to compute category GMV breakdown." />
              )}
            </div>
          </div>
        </div>

        {/* CATEGORY CHART 3: Items Sold vs Average Price per Category */}
        <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center pb-2 border-b border-border">
            <div>
              <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                Sales Volume vs Average Unit Ticket Price by Category
              </h4>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Contrasting high-volume everyday categories against higher-ticket specialty goods using dual Y-axes.
              </p>
            </div>
            <ProvenanceBadge label="HISTORICAL" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top10.map(c => ({
                  name: c.english_label || c.category_name,
                  itemsSold: c.items_sold,
                  avgPrice: Math.round(c.avg_item_price || 0),
                }))}
                margin={{ top: 10, right: 20, left: 10, bottom: 35 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 10 }}
                  stroke="#e2e8f0"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#475569', fontSize: 10 }}
                  stroke="#e2e8f0"
                  label={{ value: 'Items Sold', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, dy: 40 }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#475569', fontSize: 10 }}
                  stroke="#e2e8f0"
                  label={{ value: 'Avg Price (R$)', angle: 90, position: 'insideRight', fill: '#475569', fontSize: 10, dy: 40 }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px' }}
                  formatter={(v, name) => [
                    name === 'itemsSold' ? `${Number(v).toLocaleString()} units` : `R$ ${Number(v).toFixed(2)}`,
                    name === 'itemsSold' ? 'Items Sold' : 'Average Price',
                  ]}
                />
                <Legend
                  verticalAlign="top"
                  height={30}
                  iconType="circle"
                  formatter={(v) => <span className="text-[11px] text-foreground/85">{v === 'itemsSold' ? 'Physical Items Sold' : 'Average Unit Price (R$)'}</span>}
                />
                <Bar yAxisId="left" dataKey="itemsSold" name="itemsSold" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="avgPrice" name="avgPrice" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* SECTION B: LIVE PRODUCT (SKU) CHARTS */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between pb-1 border-b border-border">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-emerald-700" />
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
              Product-Level (SKU) Revenue &amp; Price Distribution ({totalSkus.toLocaleString()} Catalog Items)
            </h3>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            Catalog Scope: {totalSkus.toLocaleString()} Products
          </span>
        </div>

        {/* Product Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* PRODUCT CHART 1: Top 10 Revenue-Generating Individual SKUs */}
          <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Top 10 Highest-Grossing Products (SKUs)
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Individual product IDs generating the highest cumulative GMV across MySQL order items.
                </p>
              </div>
              <ProvenanceBadge label="HISTORICAL" />
            </div>

            <div className="h-64">
              {topSkusByRevenue.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topSkusByRevenue} margin={{ top: 10, right: 15, left: 10, bottom: 25 }}>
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
                      label={{ value: 'GMV (R$)', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, dy: 35 }}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px' }}
                      formatter={(v, _name, item) => [
                        `R$ ${Number(v).toLocaleString()} (${item.payload.units_sold} units @ R$ ${Number(item.payload.avg_price || 0).toFixed(2)} | ${item.payload.category})`,
                        'Total Revenue',
                      ]}
                      labelFormatter={(_lbl, items) => `SKU ${items?.[0]?.payload?.sku || ''}`}
                    />
                    <Bar dataKey="total_revenue" fill="#059669" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No SKU revenue data" description="SKU-level aggregations unavailable." />
              )}
            </div>
          </div>

          {/* PRODUCT CHART 2: Catalog Price Tier Distribution */}
          <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <div>
                <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                  Catalog Price Tier Distribution ({totalSkus.toLocaleString()} SKUs)
                </h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Live breakdown of priced SKUs across commercial selling price tiers.
                </p>
              </div>
              <ProvenanceBadge label="HISTORICAL" />
            </div>

            <div className="h-64">
              {priceTiers.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={priceTiers} margin={{ top: 10, right: 15, left: 10, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                    <XAxis
                      dataKey="tier"
                      tick={{ fill: '#475569', fontSize: 10 }}
                      stroke="#e2e8f0"
                      label={{ value: 'Unit Price Bracket', position: 'insideBottom', fill: '#475569', fontSize: 10, dy: 18 }}
                    />
                    <YAxis
                      tick={{ fill: '#475569', fontSize: 10 }}
                      stroke="#e2e8f0"
                      label={{ value: 'Product Count', angle: -90, position: 'insideLeft', fill: '#475569', fontSize: 10, dy: 45 }}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '11px' }}
                      formatter={(v, _name, item) => [
                        `${Number(v).toLocaleString()} products (${item.payload.pct} of catalog — ${item.payload.label})`,
                        'Product Count',
                      ]}
                    />
                    <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]}>
                      {priceTiers.map((_entry, index) => (
                        <Cell
                          key={`tier-${index}`}
                          fill={index === 1 ? '#2563eb' : index === 0 ? '#059669' : index === 2 ? '#d97706' : '#7c3aed'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <EmptyState title="No price tier data" description="Catalog price distribution unavailable." />
              )}
            </div>
          </div>
        </div>

        {/* FULL CATEGORY RANKING TABLE */}
        <div className="bg-muted border border-border rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-2 border-b border-border">
            <div>
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
                <Search className="w-4 h-4 text-primary" />
                <span>Complete Brazilian E-Commerce Category Ranking ({totalCategories} Categories)</span>
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Authentic commercial metrics across all product categories in the Olist marketplace.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-card border border-border rounded-xl pl-9 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-xs">
              <thead className="bg-card text-muted-foreground uppercase font-semibold sticky top-0 z-10">
                <tr>
                  <th className="py-2.5 px-3 text-left">Rank</th>
                  <th className="py-2.5 px-3 text-left cursor-pointer hover:text-foreground" onClick={() => handleSort('english_label')}>
                    Category Name (English &amp; Portuguese)
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-foreground" onClick={() => handleSort('items_sold')}>
                    Items Sold
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-foreground" onClick={() => handleSort('total_gmv')}>
                    Total GMV (R$)
                  </th>
                  <th className="py-2.5 px-3 text-right cursor-pointer hover:text-foreground" onClick={() => handleSort('avg_item_price')}>
                    Avg Item Price
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono">
                {filteredCategories.map((cat, i) => (
                  <tr key={cat.category_name || i} className="hover:bg-muted/40 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-muted-foreground">#{i + 1}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-foreground">
                      <span>{cat.english_label || cat.category_name}</span>
                      {cat.raw_category && (
                        <span className="text-[10px] text-muted-foreground font-mono block">
                          {cat.raw_category}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right text-foreground/85">
                      {Number(cat.items_sold || 0).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold text-primary">
                      {cat.formatted_gmv || `R$ ${Number(cat.total_gmv || 0).toLocaleString()}`}
                    </td>
                    <td className="py-2.5 px-3 text-right text-foreground/85">
                      {cat.formatted_avg_price || `R$ ${Number(cat.avg_item_price || 0).toFixed(2)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION C: ARCHITECTURAL & SOURCING DEEP-DIVE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-4 border-t border-border">
        <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <BookOpen className="w-5 h-5 text-primary" />
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
              1. Unified Category Taxonomy
            </h4>
          </div>
          <p className="text-xs text-foreground/85 leading-relaxed">
            Standardizes Portuguese dataset naming into canonical English taxonomy via <code className="text-primary font-mono">product_category_name_translation</code>, mapping {totalCategories} distinct categories across Brazilian consumer retail sectors.
          </p>
        </div>

        <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Percent className="w-5 h-5 text-primary" />
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
              2. Revenue Pareto Distribution
            </h4>
          </div>
          <p className="text-xs text-foreground/85 leading-relaxed">
            The top 10 categories account for <strong className="text-foreground font-mono">{top10SharePct}% ({formattedTop10M})</strong> of total category GMV, led by {top10.slice(0, 3).map(c => c.english_label || c.category_name).join(', ') || 'top retail sectors'}.
          </p>
        </div>

        <div className="bg-muted border border-border rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-border">
            <Users className="w-5 h-5 text-emerald-700" />
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
              3. Marketplace Seller Sourcing
            </h4>
          </div>
          <p className="text-xs text-foreground/85 leading-relaxed">
            Products originate from {totalSellers.toLocaleString()} registered sellers across {sellerStates} Brazilian federal states, with major fulfillment hubs concentrated in São Paulo (SP), Rio de Janeiro (RJ), and Minas Gerais (MG).
          </p>
        </div>
      </div>
    </div>
  );
}
