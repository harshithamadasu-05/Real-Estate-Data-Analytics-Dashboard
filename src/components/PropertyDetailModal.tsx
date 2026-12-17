import React from 'react';
import { Bath, BedDouble, Calendar, MapPin, Ruler, X } from 'lucide-react';
import { LocationMetric, PropertyRecord } from '../types/realEstate';
import { formatCurrency } from '../utils/formatters';

interface PropertyDetailModalProps {
  property: PropertyRecord | null;
  cityBenchmark?: LocationMetric;
  onClose: () => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  cityBenchmark,
  onClose,
}) => {
  if (!property) return null;

  const priceDeltaPct = cityBenchmark
    ? ((property.Price - cityBenchmark.avgPrice) / cityBenchmark.avgPrice) * 100
    : 0;
  const ppsfDeltaPct = cityBenchmark
    ? ((property.Price_Per_SqFt - cityBenchmark.avgPricePerSqFt) /
        cityBenchmark.avgPricePerSqFt) *
      100
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Property details for ${property.Property_ID}`}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 bg-navy-900 px-6 py-4 text-white rounded-t-2xl">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-blue-500/20 px-2 py-0.5 font-mono text-xs font-semibold text-blue-200">
                {property.Property_ID}
              </span>
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium">
                {property.Status}
              </span>
            </div>
            <h3 className="mt-1.5 text-lg font-bold">{property.Property_Type}</h3>
            <p className="flex items-center gap-1 text-xs text-blue-200">
              <MapPin className="h-3.5 w-3.5" />
              {property.Location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200">
            <div>
              <div className="text-xs font-medium text-slate-500">Listing / Sale Price</div>
              <div className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(property.Price)}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Price per Sq Ft</div>
              <div className="mt-1 text-2xl font-bold text-blue-700 tabular-nums">
                ${property.Price_Per_SqFt.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <BedDouble className="h-3.5 w-3.5 text-blue-600" />
                Bedrooms
              </div>
              <div className="mt-1 text-base font-semibold text-slate-900">
                {property.Bedrooms}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Bath className="h-3.5 w-3.5 text-blue-600" />
                Bathrooms
              </div>
              <div className="mt-1 text-base font-semibold text-slate-900">
                {property.Bathrooms}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Ruler className="h-3.5 w-3.5 text-blue-600" />
                Area
              </div>
              <div className="mt-1 text-base font-semibold text-slate-900 tabular-nums">
                {property.Area_SqFt.toLocaleString()} sq ft
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                Sale Date
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                {property.Sale_Date}
              </div>
            </div>
          </div>

          {cityBenchmark && (
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-blue-900">
                Local Market Benchmark — {cityBenchmark.location}
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 text-xs text-slate-700 sm:grid-cols-2">
                <div>
                  City Avg Price:{' '}
                  <strong className="tabular-nums">
                    {formatCurrency(cityBenchmark.avgPrice)}
                  </strong>{' '}
                  <span
                    className={`font-semibold ${
                      priceDeltaPct >= 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    ({priceDeltaPct >= 0 ? '+' : ''}
                    {priceDeltaPct.toFixed(1)}% vs city avg)
                  </span>
                </div>
                <div>
                  City Avg $/SqFt:{' '}
                  <strong className="tabular-nums">
                    ${cityBenchmark.avgPricePerSqFt.toFixed(2)}
                  </strong>{' '}
                  <span
                    className={`font-semibold ${
                      ppsfDeltaPct >= 0 ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    ({ppsfDeltaPct >= 0 ? '+' : ''}
                    {ppsfDeltaPct.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-navy-800 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
          >
            Close Inspection
          </button>
        </div>
      </div>
    </div>
  );
};
