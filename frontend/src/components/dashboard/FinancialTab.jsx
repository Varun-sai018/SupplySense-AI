import React, { useMemo } from 'react';
import {
  DollarSign,
  TrendingUp,
  Activity,
  CheckCircle2,
  BarChart2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import EmptyState from '../EmptyState';
import LoadingSpinner from '../LoadingSpinner';
import { ProvenanceBadge, TabErrorState, PAYMENT_METHOD_COLORS } from './DashboardShared';

export default function FinancialTab({ data, loading, error, onRetry }) {
  const monthlyFinancials = data?.monthly_financials || [];
  const paymentMethods = data?.payment_methods || [];

  const totalPaymentTransactions = useMemo(
    () => paymentMethods.reduce((acc, pm) => acc + (Number(pm.transactions) || 0), 0),
    [paymentMethods]
  );

  const monthRangeLabel = useMemo(() => {
    if (monthlyFinancials.length === 0) return 'historical transactions';
    const first = monthlyFinancials[0]?.month;
    const last = monthlyFinancials[monthlyFinancials.length - 1]?.month;
    return first && last ? `${first} to ${last}` : 'historical transactions';
  }, [monthlyFinancials]);

  if (loading && !data) return <LoadingSpinner message="Loading financial economics..." />;
  if (error && !data) return <TabErrorState domain="Sales & Financials" error={error} onRetry={onRetry} />;
  if (!data) return <EmptyState title="No financial data" description="Financial economics telemetry unavailable." />;

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-muted border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground uppercase tracking-wide">Gross Merchandise Value</span>
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{data.formatted_gmv || '—'}</p>
          <ProvenanceBadge label="HISTORICAL" />
        </div>

        <div className="bg-muted border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-emerald-700" />
            <span className="text-xs text-muted-foreground uppercase tracking-wide">Average Order Value</span>
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{data.formatted_aov || '—'}</p>
          <ProvenanceBadge label="HISTORICAL" />
        </div>

        <div className="bg-muted border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Activity className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground uppercase tracking-wide">Total Orders</span>
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{(data.total_orders || 0).toLocaleString()}</p>
          <ProvenanceBadge label="HISTORICAL" />
        </div>

        <div className="bg-muted border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span className="text-xs text-muted-foreground uppercase tracking-wide">Delivered Orders</span>
          </div>
          <p className="text-2xl font-bold text-foreground mt-1">{(data.delivered_orders || 0).toLocaleString()}</p>
          <ProvenanceBadge label="HISTORICAL" />
        </div>
      </div>

      {/* Monthly GMV & Order Volume Trajectory */}
      <div className="bg-muted border border-border rounded-2xl p-5 shadow-sm space-y-3">
        <div className="flex justify-between items-center pb-2 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" />
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">
                Historical Monthly GMV &amp; Order Trajectory
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Real aggregated GMV (R$) and distinct order volume from Brazilian transactions ({monthRangeLabel}).
            </p>
          </div>
          <ProvenanceBadge label="HISTORICAL" />
        </div>

        <div className="h-64">
          {monthlyFinancials.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyFinancials} margin={{ top: 10, right: 30, left: 25, bottom: 20 }}>
                <defs>
                  <linearGradient id="gmvGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#475569', fontSize: 10 }}
                  stroke="#e2e8f0"
                  label={{ value: 'Transaction Month (YYYY-MM)', position: 'insideBottom', fill: '#475569', fontSize: 10, dy: 15 }}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#475569', fontSize: 10 }}
                  stroke="#e2e8f0"
                  tickFormatter={(v) => `R$ ${(v / 1000).toLocaleString(undefined, { maximumFractionDigits: 0 })}k`}
                  label={{ value: 'GMV (R$)', angle: -90, position: 'insideLeft', fill: '#2563eb', fontSize: 10, dy: 35 }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: '#059669', fontSize: 10 }}
                  stroke="#e2e8f0"
                  tickFormatter={(v) => `${Math.round(v).toLocaleString()}`}
                  label={{ value: 'Distinct Orders', angle: 90, position: 'insideRight', fill: '#059669', fontSize: 10, dy: 35 }}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '12px' }}
                  formatter={(val, name) => {
                    if (name === 'gmv') return [`R$ ${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Monthly GMV'];
                    return [`${Math.round(Number(val)).toLocaleString()} orders`, 'Distinct Orders'];
                  }}
                  labelFormatter={(lbl) => `Month: ${lbl}`}
                />
                <Legend verticalAlign="top" height={36} formatter={(val) => <span className="text-xs text-foreground/85 mr-2">{val === 'gmv' ? 'Gross Merchandise Value (R$)' : 'Order Volume'}</span>} />
                <Area yAxisId="left" type="monotone" dataKey="gmv" name="gmv" stroke="#2563eb" fill="url(#gmvGrad)" strokeWidth={2.5} />
                <Line yAxisId="right" type="monotone" dataKey="orders" name="orders" stroke="#059669" strokeWidth={2} dot={{ r: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : <EmptyState title="No monthly trend" description="Financial trend records unavailable." />}
        </div>
      </div>

      {/* Payment Method Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-muted border border-border rounded-2xl p-5">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Payment Rail Share</h3>
            <ProvenanceBadge label="HISTORICAL" />
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Share of total GMV across {totalPaymentTransactions.toLocaleString()} payment transactions.
          </p>
          <div className="h-56">
            {paymentMethods.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={paymentMethods} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="total_value">
                    {paymentMethods.map((entry) => (
                      <Cell key={entry.payment_type} fill={PAYMENT_METHOD_COLORS[entry.payment_type] || '#64748b'} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.75rem', fontSize: '12px' }}
                    formatter={(val, name, item) => [`${item.payload.formatted_value} (${item.payload.percentage}%)`, item.payload.label]}
                  />
                  <Legend verticalAlign="bottom" height={36} formatter={(val, item) => <span className="text-xs text-foreground/85">{item.payload.label}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyState title="No payment data" description="Payment rail distribution unavailable." />}
          </div>
        </div>

        <div className="bg-muted border border-border rounded-2xl p-5 lg:col-span-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Payment Rails Volume Breakdown</h3>
            <ProvenanceBadge label="HISTORICAL" />
          </div>
          <p className="text-xs text-muted-foreground mb-4">Detailed transaction count, GMV, and percentage contribution.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-muted-foreground text-left border-b border-border">
                  <th className="pb-2 font-semibold">Payment Type</th>
                  <th className="pb-2 font-semibold text-right">Transactions</th>
                  <th className="pb-2 font-semibold text-right">GMV (R$)</th>
                  <th className="pb-2 font-semibold text-right">Share (%)</th>
                  <th className="pb-2 pl-4 font-semibold">Share Bar</th>
                </tr>
              </thead>
              <tbody>
                {paymentMethods.map((pm) => (
                  <tr key={pm.payment_type} className="border-b border-border last:border-0 hover:bg-muted/40">
                    <td className="py-2.5 font-semibold text-foreground flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PAYMENT_METHOD_COLORS[pm.payment_type] || '#64748b' }} />
                      <span>{pm.label}</span>
                    </td>
                    <td className="py-2.5 text-right font-mono text-foreground/85">{pm.transactions.toLocaleString()}</td>
                    <td className="py-2.5 text-right font-mono font-semibold text-primary">{pm.formatted_value}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-foreground">{pm.percentage}%</td>
                    <td className="py-2.5 pl-4 w-32">
                      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pm.percentage}%`, backgroundColor: PAYMENT_METHOD_COLORS[pm.payment_type] || '#2563eb' }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
