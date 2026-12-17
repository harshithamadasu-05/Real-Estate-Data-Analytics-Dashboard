import React from 'react';
import {
  Building,
  CheckCircle2,
  DollarSign,
  Home,
  Ruler,
  TrendingUp,
} from 'lucide-react';
import { KpiMetrics } from '../types/realEstate';
import {
  formatCurrency,
  formatCurrencyCompact,
  formatNumber,
  formatPercent,
} from '../utils/formatters';

interface KpiGridProps {
  kpis: KpiMetrics;
  loading?: boolean;
}

export const KpiGrid: React.FC<KpiGridProps> = ({ kpis, loading = false }) => {
  const cards = [
    {
      label: 'Total Properties',
      value: formatNumber(kpis.totalProperties),
      subtext: `Portfolio value ${formatCurrencyCompact(kpis.totalPortfolioValue)}`,
      icon: Building,
      accent: 'border-t-blue-600',
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Total Sales',
      value: formatNumber(kpis.totalSales),
      subtext: `${formatPercent(kpis.conversionRate)} closed conversion`,
      icon: CheckCircle2,
      accent: 'border-t-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Average Property Price',
      value: formatCurrency(kpis.avgPrice),
      subtext: 'Arithmetic mean across selection',
      icon: Home,
      accent: 'border-t-indigo-600',
      iconBg: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Median Property Price',
      value: formatCurrency(kpis.medianPrice),
      subtext: '50th percentile market midpoint',
      icon: TrendingUp,
      accent: 'border-t-sky-600',
      iconBg: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Avg Price / Sq Ft',
      value: `$${kpis.avgPricePerSqFt.toFixed(2)}`,
      subtext: 'Unit valuation benchmark',
      icon: Ruler,
      accent: 'border-t-cyan-600',
      iconBg: 'bg-cyan-50 text-cyan-700',
    },
    {
      label: 'Total Revenue',
      value: formatCurrencyCompact(kpis.totalRevenue),
      subtext: `${formatCurrency(kpis.totalRevenue)} closed volume`,
      icon: DollarSign,
      accent: 'border-t-navy-800',
      iconBg: 'bg-slate-100 text-navy-800',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-6 w-28 rounded bg-slate-200" />
            <div className="mt-3 h-2.5 w-32 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <section
      aria-label="Key Performance Indicators"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-xl border border-slate-200/90 border-t-4 ${card.accent} bg-white p-4 shadow-sm transition hover:shadow-md`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">{card.label}</span>
              <div className={`rounded-lg p-1.5 ${card.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {card.value}
            </div>
            <div className="mt-1 truncate text-[11px] font-medium text-slate-500">
              {card.subtext}
            </div>
          </div>
        );
      })}
    </section>
  );
};
