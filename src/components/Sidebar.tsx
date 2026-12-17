import React from 'react';
import {
  BarChart3,
  Building2,
  Database,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  TrendingUp,
  X,
} from 'lucide-react';
import { PageId } from '../types/realEstate';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  datasetSource: string;
  isSyntheticSample: boolean;
  totalLoadedRecords: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: PageId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'overview',
    label: 'Overview',
    subtitle: 'Executive KPIs & 6-chart suite',
    icon: LayoutDashboard,
  },
  {
    id: 'property-analysis',
    label: 'Property Analysis',
    subtitle: 'Types, pricing & inventory table',
    icon: Building2,
  },
  {
    id: 'location-analysis',
    label: 'Location Analysis',
    subtitle: 'City benchmarks & spread',
    icon: MapPin,
  },
  {
    id: 'sales-trends',
    label: 'Sales Trends',
    subtitle: 'Monthly velocity & revenue',
    icon: TrendingUp,
  },
  {
    id: 'data-management',
    label: 'Data Management',
    subtitle: 'CSV upload, cleaning & SQL',
    icon: Database,
  },
  {
    id: 'insights',
    label: 'Insights & Recommendations',
    subtitle: 'Automated market takeaways',
    icon: Lightbulb,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  datasetSource,
  isSyntheticSample,
  totalLoadedRecords,
  mobileOpen,
  onCloseMobile,
}) => {
  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-100">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500 text-white shadow-sm">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight text-white">PropPulse BI</div>
            <div className="text-[11px] font-medium text-blue-200/80">
              Real Estate Analytics
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-md p-1 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Dashboard pages">
        <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Analytics Workspace
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectPage(item.id);
                onCloseMobile();
              }}
              className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  isActive ? 'text-white' : 'text-blue-300/80'
                }`}
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{item.label}</div>
                <div
                  className={`truncate text-[11px] ${
                    isActive ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {item.subtitle}
                </div>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Dataset Status Card */}
      <div className="border-t border-white/10 p-4">
        <div className="rounded-lg bg-navy-950/70 p-3 ring-1 ring-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Active Dataset
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isSyntheticSample
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {isSyntheticSample ? 'Synthetic' : 'Custom CSV'}
            </span>
          </div>
          <div className="mt-1.5 truncate text-xs font-medium text-white" title={datasetSource}>
            {datasetSource}
          </div>
          <div className="mt-1 text-[11px] text-slate-400 tabular-nums">
            {totalLoadedRecords.toLocaleString()} cleaned records
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
