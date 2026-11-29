import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  PlayCircle,
  Database,
  GitBranch,
  TrendingUp,
  X,
  Package,
  FlaskConical,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/inventory', label: 'Inventory & Supply', icon: Package },
  { to: '/executions', label: 'Executions', icon: PlayCircle },
  { to: '/datasets', label: 'Datasets', icon: Database },
  { to: '/dependencies', label: 'Dependencies', icon: GitBranch },
  { to: '/forecasts', label: 'Forecasts', icon: TrendingUp },
  { to: '/simulation', label: 'Simulation Lab', icon: FlaskConical },
];

export default function Sidebar({ isOpen, onClose }) {
  const { pathname } = useLocation();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 bottom-0 left-0 z-50 w-56 bg-sidebar border-r border-sidebar-border flex flex-col transition-transform duration-200 ease-in-out
          lg:translate-x-0 lg:static lg:z-0 shrink-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="px-4 py-3 border-b border-sidebar-border flex items-center justify-between lg:hidden">
          <span className="font-semibold text-sm text-sidebar-foreground">Navigation</span>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <div className="px-2.5 py-2 text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
            Workspace
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => onClose && onClose()}
                className={`
                  flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors
                  ${
                    isActive
                      ? 'bg-sidebar-accent text-primary font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
                  }
                `}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-sidebar-border text-xs text-muted-foreground">
          <div className="font-medium text-foreground mb-1">Pipeline Stages</div>
          <div className="font-mono text-[11px] leading-relaxed text-muted-foreground">
            Ingest → Rules → Run → Forecast
          </div>
        </div>
      </aside>
    </>
  );
}
