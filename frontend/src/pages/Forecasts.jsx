import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, ClipboardCheck } from 'lucide-react';
import DemandForecastingWorkspace from '../components/DemandForecastingWorkspace';
import ForecastRecommendationsPanel from '../components/ForecastRecommendationsPanel';

/**
 * Forecasts & Replenishment Governance Hub
 *
 * Replaces earlier synthetic baseline simulator with live backend intelligence:
 *   1. DemandForecastingWorkspace -> Category & SKU demand trajectories, XGBoost vs Naive
 *      Baseline validation/test metrics, and SKU replenishment risk explorer.
 *   2. ForecastRecommendationsPanel + ReplenishmentApprovalsQueue -> Operational reorder
 *      recommendations, multi-SKU ambiguity detection, and RBAC approval governance.
 */
export default function Forecasts({ refreshTrigger }) {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('workspace');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground tracking-tight">
            Demand Forecasts &amp; Replenishment Governance
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Live XGBoost forecast analytics across Olist categories, model benchmark validation, and RBAC reorder approvals.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-muted/60 border border-border rounded-xl p-1 self-start sm:self-auto">
          <button
            onClick={() => setActiveView('workspace')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeView === 'workspace'
                ? 'bg-card text-foreground shadow-xs border border-border'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-primary" />
            <span>Forecast Analytics</span>
          </button>
          <button
            onClick={() => setActiveView('recommendations')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeView === 'recommendations'
                ? 'bg-card text-foreground shadow-xs border border-border'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5 text-emerald-700" />
            <span>Recommendations &amp; Approvals</span>
          </button>
        </div>
      </div>

      {activeView === 'workspace' ? (
        <DemandForecastingWorkspace
          refreshTrigger={refreshTrigger}
          onNavigateInventory={() => navigate('/inventory')}
        />
      ) : (
        <ForecastRecommendationsPanel refreshTrigger={refreshTrigger} />
      )}
    </div>
  );
}
