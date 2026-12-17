import React, { useState } from 'react';
import { ChevronDown, Filter, RotateCcw, Search } from 'lucide-react';
import { DashboardFilters, PropertyStatus } from '../types/realEstate';

interface FilterBarProps {
  filters: DashboardFilters;
  availableLocations: string[];
  availablePropertyTypes: string[];
  onChange: (next: DashboardFilters) => void;
  onReset: () => void;
  filteredCount: number;
  totalCount: number;
}

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  onClear: () => void;
}

const MultiSelectDropdown: React.FC<MultiSelectDropdownProps> = ({
  label,
  options,
  selected,
  onToggle,
  onClear,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-xs transition hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
      >
        <span className="truncate">
          {selected.length === 0
            ? `${label}: All`
            : `${label}: ${selected.length} selected`}
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute left-0 z-30 mt-1.5 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
            <div className="mb-1.5 flex items-center justify-between border-b border-slate-100 px-1.5 pb-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {label}
              </span>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  className="text-[11px] font-medium text-blue-600 hover:text-blue-700"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="max-h-52 space-y-1 overflow-y-auto">
              {options.map((opt) => {
                const checked = selected.includes(opt);
                return (
                  <label
                    key={opt}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(opt)}
                      className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="truncate">{opt}</span>
                  </label>
                );
              })}
              {options.length === 0 && (
                <div className="px-2 py-2 text-xs text-slate-400">No options available</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  availableLocations,
  availablePropertyTypes,
  onChange,
  onReset,
  filteredCount,
  totalCount,
}) => {
  const toggleItem = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  const activeFilterCount =
    (filters.locations.length > 0 ? 1 : 0) +
    (filters.propertyTypes.length > 0 ? 1 : 0) +
    (filters.minPrice !== null ? 1 : 0) +
    (filters.maxPrice !== null ? 1 : 0) +
    (filters.bedrooms !== 'all' ? 1 : 0) +
    (filters.status !== 'all' ? 1 : 0) +
    (filters.searchQuery.trim() ? 1 : 0);

  return (
    <section
      aria-label="Dashboard filters"
      className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-blue-600" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Interactive Market Slicers
          </h2>
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
              {activeFilterCount} active
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 tabular-nums">
            Showing <strong className="text-slate-800">{filteredCount}</strong> of{' '}
            <strong className="text-slate-800">{totalCount}</strong> properties
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
        {/* Search */}
        <div className="relative xl:col-span-2">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => onChange({ ...filters, searchQuery: e.target.value })}
            placeholder="Search ID, city, type..."
            aria-label="Search properties"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Location Multi-Select */}
        <MultiSelectDropdown
          label="Location"
          options={availableLocations}
          selected={filters.locations}
          onToggle={(val) =>
            onChange({ ...filters, locations: toggleItem(filters.locations, val) })
          }
          onClear={() => onChange({ ...filters, locations: [] })}
        />

        {/* Property Type Multi-Select */}
        <MultiSelectDropdown
          label="Property Type"
          options={availablePropertyTypes}
          selected={filters.propertyTypes}
          onToggle={(val) =>
            onChange({
              ...filters,
              propertyTypes: toggleItem(filters.propertyTypes, val),
            })
          }
          onClear={() => onChange({ ...filters, propertyTypes: [] })}
        />

        {/* Bedrooms */}
        <select
          aria-label="Bedrooms filter"
          value={filters.bedrooms}
          onChange={(e) => onChange({ ...filters, bedrooms: e.target.value })}
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="all">Bedrooms: All</option>
          <option value="1">1 Bedroom</option>
          <option value="2">2 Bedrooms</option>
          <option value="3">3 Bedrooms</option>
          <option value="4">4 Bedrooms</option>
          <option value="5+">5+ Bedrooms</option>
        </select>

        {/* Status */}
        <select
          aria-label="Status filter"
          value={filters.status}
          onChange={(e) =>
            onChange({ ...filters, status: e.target.value as 'all' | PropertyStatus })
          }
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          <option value="all">Status: All</option>
          <option value="Sold">Sold</option>
          <option value="Pending">Pending</option>
          <option value="Active">Active</option>
        </select>

        {/* Min / Max Price */}
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={0}
            step={25000}
            placeholder="Min $"
            aria-label="Minimum price"
            value={filters.minPrice ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                minPrice: e.target.value === '' ? null : Number(e.target.value),
              })
            }
            className="h-9 w-1/2 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <input
            type="number"
            min={0}
            step={25000}
            placeholder="Max $"
            aria-label="Maximum price"
            value={filters.maxPrice ?? ''}
            onChange={(e) =>
              onChange({
                ...filters,
                maxPrice: e.target.value === '' ? null : Number(e.target.value),
              })
            }
            className="h-9 w-1/2 rounded-lg border border-slate-200 bg-white px-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Date Range */}
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate}
            onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
            className="h-9 w-1/2 rounded-lg border border-slate-200 bg-white px-1.5 text-[11px] text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <input
            type="date"
            aria-label="End date"
            value={filters.endDate}
            onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
            className="h-9 w-1/2 rounded-lg border border-slate-200 bg-white px-1.5 text-[11px] text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>
    </section>
  );
};
