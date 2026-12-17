import React from 'react';
import {
  Award,
  Building2,
  CalendarCheck,
  DollarSign,
  Lightbulb,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { MarketInsights, PropertyRecord } from '../types/realEstate';
import { formatCurrency, formatCurrencyCompact, formatPercent } from '../utils/formatters';

interface InsightsPanelProps {
  insights: MarketInsights;
  onSelectProperty: (property: PropertyRecord) => void;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({
  insights,
  onSelectProperty,
}) => {
  const maxLocationAvg = Math.max(
    1,
    ...insights.locationAverages.map((l) => l.avgPrice)
  );

  return (
    <div className="space-y-6">
      {/* Headline Insight Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Most Expensive Location
            </span>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {insights.mostExpensiveLocation?.location ?? 'N/A'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {insights.mostExpensiveLocation
              ? `Average price of ${formatCurrency(
                  insights.mostExpensiveLocation.avgPrice
                )} ($${insights.mostExpensiveLocation.avgPricePerSqFt.toFixed(2)}/sq ft)`
              : 'Insufficient records'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Most Affordable Location
            </span>
            <TrendingDown className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {insights.mostAffordableLocation?.location ?? 'N/A'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {insights.mostAffordableLocation
              ? `Average price of ${formatCurrency(
                  insights.mostAffordableLocation.avgPrice
                )} ($${insights.mostAffordableLocation.avgPricePerSqFt.toFixed(2)}/sq ft)`
              : 'Insufficient records'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Most Popular Property Type
            </span>
            <Building2 className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {insights.mostPopularPropertyType?.propertyType ?? 'N/A'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {insights.mostPopularPropertyType
              ? `${insights.mostPopularPropertyType.count} properties (${formatPercent(
                  insights.mostPopularPropertyType.sharePct
                )} share)`
              : 'Insufficient records'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Highest Sales Month
            </span>
            <CalendarCheck className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {insights.highestSalesMonth?.label ?? 'N/A'}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {insights.highestSalesMonth
              ? `${insights.highestSalesMonth.salesCount} closed sales totaling ${formatCurrencyCompact(
                  insights.highestSalesMonth.revenue
                )}`
              : 'Insufficient records'}
          </p>
        </div>
      </div>

      {/* Executive Business Recommendations */}
      <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-white to-blue-50/50 p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-blue-600" />
          <h3 className="text-sm font-semibold text-slate-900">
            Automated Executive Insights & Business Recommendations
          </h3>
        </div>
        <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
          {insights.recommendations.map((rec, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Average Property Price by Location */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <DollarSign className="h-4 w-4 text-blue-600" />
            Average Property Price by Location
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Ranked city averages from current filtered dataset
          </p>
          <div className="mt-4 space-y-3">
            {insights.locationAverages.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                No locations match active filters.
              </div>
            ) : (
              insights.locationAverages.map((loc) => {
                const widthPct = Math.round((loc.avgPrice / maxLocationAvg) * 100);
                return (
                  <div key={loc.location} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">
                        {loc.location}{' '}
                        <span className="text-slate-400">({loc.propertyCount})</span>
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(loc.avgPrice)} · ${loc.avgPricePerSqFt.toFixed(0)}
                        /sq ft
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Highest Price per Sq Ft Properties */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Award className="h-4 w-4 text-blue-600" />
            Top Properties by Price per Square Foot
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Premium unit-value leaders (click a property to inspect)
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2">ID</th>
                  <th className="border-b border-slate-200 px-3 py-2">Location</th>
                  <th className="border-b border-slate-200 px-3 py-2">Type</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right">
                    Price
                  </th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right">
                    $/SqFt
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {insights.topPricePerSqFtProperties.map((prop) => (
                  <tr
                    key={prop.Property_ID}
                    onClick={() => onSelectProperty(prop)}
                    className="cursor-pointer hover:bg-blue-50/50"
                  >
                    <td className="px-3 py-2 font-mono text-[11px] font-semibold text-navy-800">
                      {prop.Property_ID}
                    </td>
                    <td className="px-3 py-2 font-medium text-slate-800">
                      {prop.Location}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{prop.Property_Type}</td>
                    <td className="px-3 py-2 text-right font-medium tabular-nums">
                      {formatCurrency(prop.Price)}
                    </td>
                    <td className="px-3 py-2 text-right font-bold text-blue-700 tabular-nums">
                      ${prop.Price_Per_SqFt.toFixed(2)}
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
};
