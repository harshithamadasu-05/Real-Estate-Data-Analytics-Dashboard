import { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Info, Menu } from 'lucide-react';
import {
  LocationPriceChart,
  MonthlySalesChart,
  PriceHistogramChart,
  PriceVsAreaScatterChart,
  PropertyTypePieChart,
  PropertyTypeSalesChart,
} from './components/ChartsSuite';
import { DataManagementPanel } from './components/DataManagementPanel';
import { FilterBar } from './components/FilterBar';
import { InsightsPanel } from './components/InsightsPanel';
import { KpiGrid } from './components/KpiGrid';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { PropertyTable } from './components/PropertyTable';
import { Sidebar } from './components/Sidebar';
import {
  SAMPLE_DATASET_NOTICE,
  SAMPLE_REAL_ESTATE_DATA,
} from './data/sampleDataset';
import {
  CsvValidationReport,
  DashboardFilters,
  PageId,
  PropertyRecord,
  SavedPreferences,
  SortDirection,
  SortField,
} from './types/realEstate';
import {
  applyFilters,
  calculateKpis,
  generateInsights,
  getDefaultFilters,
  getLocationMetrics,
  getMonthlySalesSeries,
  getPriceHistogram,
  getPriceVsAreaScatter,
  getPropertyTypeMetrics,
  sortProperties,
} from './utils/analytics';
import {
  buildDashboardReportMarkdown,
  recordsToCsv,
  triggerFileDownload,
} from './utils/csvProcessor';
import { formatCurrency, formatCurrencyCompact } from './utils/formatters';

const PREFERENCES_STORAGE_KEY = 'proppulse_bi_preferences_v1';

const PAGE_TITLES: Record<PageId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Executive Market Overview',
    subtitle: 'Portfolio KPIs, pricing distributions, and multi-dimensional sales trends',
  },
  'property-analysis': {
    title: 'Property Analysis',
    subtitle: 'Property type mix, price-to-area dynamics, and searchable inventory explorer',
  },
  'location-analysis': {
    title: 'Location Analysis',
    subtitle: 'City-by-city valuation benchmarks, unit pricing, and market concentration',
  },
  'sales-trends': {
    title: 'Sales Trends',
    subtitle: 'Monthly transaction velocity, revenue performance, and seasonal momentum',
  },
  'data-management': {
    title: 'Data Management & SQL Workbench',
    subtitle: 'CSV upload, schema validation, data cleaning diagnostics, and live SQL queries',
  },
  insights: {
    title: 'Insights & Recommendations',
    subtitle: 'Automated executive findings and pricing strategy recommendations',
  },
};

function loadSavedPreferences(): Partial<SavedPreferences> | null {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<SavedPreferences>;
  } catch {
    return null;
  }
}

export function App() {
  const savedPrefs = useMemo(() => loadSavedPreferences(), []);

  const [records, setRecords] = useState<PropertyRecord[]>(SAMPLE_REAL_ESTATE_DATA);
  const [datasetSource, setDatasetSource] = useState<string>(
    'Synthetic Sample Dataset (240 records)'
  );
  const [isSyntheticSample, setIsSyntheticSample] = useState<boolean>(true);
  const [lastValidationReport, setLastValidationReport] =
    useState<CsvValidationReport | null>(null);

  const [activePage, setActivePage] = useState<PageId>(
    savedPrefs?.activePage ?? 'overview'
  );
  const [filters, setFilters] = useState<DashboardFilters>(() => ({
    ...getDefaultFilters(SAMPLE_REAL_ESTATE_DATA),
    ...(savedPrefs?.filters ?? {}),
  }));
  const [sortField, setSortField] = useState<SortField>(
    savedPrefs?.sortField ?? 'Price'
  );
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    savedPrefs?.sortDirection ?? 'desc'
  );
  const [selectedProperty, setSelectedProperty] = useState<PropertyRecord | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persist user preferences to localStorage
  useEffect(() => {
    try {
      const prefs: SavedPreferences = {
        activePage,
        filters,
        sortField,
        sortDirection,
      };
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [activePage, filters, sortField, sortDirection]);

  const availableLocations = useMemo(
    () => Array.from(new Set(records.map((r) => r.Location))).sort(),
    [records]
  );

  const availablePropertyTypes = useMemo(
    () => Array.from(new Set(records.map((r) => r.Property_Type))).sort(),
    [records]
  );

  const filteredRecords = useMemo(
    () => applyFilters(records, filters),
    [records, filters]
  );

  const sortedRecords = useMemo(
    () => sortProperties(filteredRecords, sortField, sortDirection),
    [filteredRecords, sortField, sortDirection]
  );

  const kpis = useMemo(() => calculateKpis(filteredRecords), [filteredRecords]);
  const monthlySeries = useMemo(
    () => getMonthlySalesSeries(filteredRecords),
    [filteredRecords]
  );
  const locationMetrics = useMemo(
    () => getLocationMetrics(filteredRecords),
    [filteredRecords]
  );
  const propertyTypeMetrics = useMemo(
    () => getPropertyTypeMetrics(filteredRecords),
    [filteredRecords]
  );
  const priceHistogram = useMemo(
    () => getPriceHistogram(filteredRecords, 8),
    [filteredRecords]
  );
  const scatterData = useMemo(
    () => getPriceVsAreaScatter(filteredRecords),
    [filteredRecords]
  );
  const insights = useMemo(() => generateInsights(filteredRecords), [filteredRecords]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'Price' || field === 'Price_Per_SqFt' ? 'desc' : 'asc');
    }
  };

  const handleResetFilters = () => {
    setFilters(getDefaultFilters(records));
  };

  const handleDatasetLoaded = (
    newRecords: PropertyRecord[],
    sourceName: string,
    report: CsvValidationReport
  ) => {
    setRecords(newRecords);
    setDatasetSource(sourceName);
    setIsSyntheticSample(false);
    setLastValidationReport(report);
    setFilters(getDefaultFilters(newRecords));
  };

  const handleResetToSample = () => {
    setRecords(SAMPLE_REAL_ESTATE_DATA);
    setDatasetSource('Synthetic Sample Dataset (240 records)');
    setIsSyntheticSample(true);
    setLastValidationReport(null);
    setFilters(getDefaultFilters(SAMPLE_REAL_ESTATE_DATA));
  };

  const handleDownloadFilteredCsv = () => {
    const csv = recordsToCsv(sortedRecords);
    triggerFileDownload(csv, 'real_estate_filtered_export.csv');
  };

  const handleDownloadReport = () => {
    const reportMd = buildDashboardReportMarkdown(
      kpis,
      insights,
      filters,
      datasetSource
    );
    triggerFileDownload(
      reportMd,
      'real_estate_executive_report.md',
      'text/markdown;charset=utf-8;'
    );
  };

  const pageMeta = PAGE_TITLES[activePage];
  const selectedCityBenchmark = selectedProperty
    ? locationMetrics.find((m) => m.location === selectedProperty.Location)
    : undefined;

  return (
    <div className="flex min-h-screen bg-[#f4f6f9] text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        datasetSource={datasetSource}
        isSyntheticSample={isSyntheticSample}
        totalLoadedRecords={records.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-navy-900 sm:text-xl">
                  {pageMeta.title}
                </h1>
                <p className="text-xs text-slate-500">{pageMeta.subtitle}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadFilteredCsv}
                disabled={sortedRecords.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5 text-blue-600" />
                Export Filtered CSV
              </button>
              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-800 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-navy-900"
              >
                <FileText className="h-3.5 w-3.5" />
                Download Report
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 space-y-5 p-4 sm:p-6">
          {isSyntheticSample && (
            <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-blue-900">
              <Info className="h-4 w-4 shrink-0 text-blue-600" />
              <span>{SAMPLE_DATASET_NOTICE}</span>
            </div>
          )}

          {activePage !== 'data-management' && (
            <FilterBar
              filters={filters}
              availableLocations={availableLocations}
              availablePropertyTypes={availablePropertyTypes}
              onChange={setFilters}
              onReset={handleResetFilters}
              filteredCount={filteredRecords.length}
              totalCount={records.length}
            />
          )}

          {activePage === 'overview' && (
            <div className="space-y-5">
              <KpiGrid kpis={kpis} />
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <MonthlySalesChart data={monthlySeries} />
                <LocationPriceChart data={locationMetrics} />
                <PropertyTypePieChart data={propertyTypeMetrics} />
                <PriceHistogramChart data={priceHistogram} />
                <PropertyTypeSalesChart data={propertyTypeMetrics} />
                <PriceVsAreaScatterChart data={scatterData} />
              </div>
            </div>
          )}

          {activePage === 'property-analysis' && (
            <div className="space-y-5">
              <KpiGrid kpis={kpis} />
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <PropertyTypePieChart data={propertyTypeMetrics} />
                <PropertyTypeSalesChart data={propertyTypeMetrics} />
                <PriceHistogramChart data={priceHistogram} />
                <PriceVsAreaScatterChart data={scatterData} />
              </div>
              <PropertyTable
                records={sortedRecords}
                sortField={sortField}
                sortDirection={sortDirection}
                onSortChange={handleSortChange}
                onSelectProperty={setSelectedProperty}
              />
            </div>
          )}

          {activePage === 'location-analysis' && (
            <div className="space-y-5">
              <KpiGrid kpis={kpis} />
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <LocationPriceChart data={locationMetrics} />
                <PriceVsAreaScatterChart data={scatterData} />
              </div>
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-4 py-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    City Valuation & Sales Performance Matrix
                  </h3>
                  <p className="text-xs text-slate-500">
                    Comprehensive location-level metrics derived from current filtered properties
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="border-b border-slate-200 px-4 py-2.5">Location</th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Properties
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Sold Units
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Avg Price
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Median Price
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Avg $/SqFt
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Price Range
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Closed Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {locationMetrics.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                            No location records match the active filters.
                          </td>
                        </tr>
                      ) : (
                        locationMetrics.map((loc) => (
                          <tr key={loc.location} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-semibold text-slate-900">
                              {loc.location}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              {loc.propertyCount}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              {loc.salesCount}
                            </td>
                            <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                              {formatCurrency(loc.avgPrice)}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              {formatCurrency(loc.medianPrice)}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              ${loc.avgPricePerSqFt.toFixed(2)}
                            </td>
                            <td className="px-4 py-2.5 text-right text-slate-600 tabular-nums">
                              {formatCurrencyCompact(loc.minPrice)} –{' '}
                              {formatCurrencyCompact(loc.maxPrice)}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-navy-800 tabular-nums">
                              {formatCurrency(loc.totalRevenue)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activePage === 'sales-trends' && (
            <div className="space-y-5">
              <KpiGrid kpis={kpis} />
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <MonthlySalesChart data={monthlySeries} />
                <PropertyTypeSalesChart data={propertyTypeMetrics} />
              </div>
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 px-4 py-3">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Monthly Sales & Revenue Ledger
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chronological breakdown of closed deals, listing volume, and average sale valuation
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                      <tr>
                        <th className="border-b border-slate-200 px-4 py-2.5">Month</th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Total Listings
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Sold Units
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Avg Property Price
                        </th>
                        <th className="border-b border-slate-200 px-4 py-2.5 text-right">
                          Closed Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {monthlySeries.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                            No monthly trend records match the active filters.
                          </td>
                        </tr>
                      ) : (
                        monthlySeries.map((m) => (
                          <tr key={m.month} className="hover:bg-slate-50">
                            <td className="px-4 py-2.5 font-semibold text-slate-800">
                              {m.label}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              {m.totalListings}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              {m.salesCount}
                            </td>
                            <td className="px-4 py-2.5 text-right tabular-nums">
                              {formatCurrency(m.avgPrice)}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-navy-800 tabular-nums">
                              {formatCurrency(m.revenue)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activePage === 'data-management' && (
            <DataManagementPanel
              records={records}
              datasetSource={datasetSource}
              isSyntheticSample={isSyntheticSample}
              lastValidationReport={lastValidationReport}
              onDatasetLoaded={handleDatasetLoaded}
              onResetToSample={handleResetToSample}
            />
          )}

          {activePage === 'insights' && (
            <InsightsPanel
              insights={insights}
              onSelectProperty={setSelectedProperty}
            />
          )}
        </main>
      </div>

      <PropertyDetailModal
        property={selectedProperty}
        cityBenchmark={selectedCityBenchmark}
        onClose={() => setSelectedProperty(null)}
      />
    </div>
  );
}

export default App;
