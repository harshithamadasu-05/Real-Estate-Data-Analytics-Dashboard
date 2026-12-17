import {
  DashboardFilters,
  KpiMetrics,
  LocationMetric,
  MarketInsights,
  MonthlySalesPoint,
  PriceHistogramBin,
  PropertyRecord,
  PropertyTypeMetric,
  ScatterPoint,
  SortDirection,
  SortField,
} from '../types/realEstate';
import { formatCurrency, formatCurrencyCompact, formatMonthLabel, formatPercent } from './formatters';

export function getDefaultFilters(records: PropertyRecord[]): DashboardFilters {
  const dates = records
    .map((r) => r.Sale_Date)
    .filter(Boolean)
    .sort();
  return {
    locations: [],
    propertyTypes: [],
    minPrice: null,
    maxPrice: null,
    bedrooms: 'all',
    startDate: dates[0] ?? '',
    endDate: dates[dates.length - 1] ?? '',
    searchQuery: '',
    status: 'all',
  };
}

export function applyFilters(
  records: PropertyRecord[],
  filters: DashboardFilters
): PropertyRecord[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return records.filter((record) => {
    if (filters.locations.length > 0 && !filters.locations.includes(record.Location)) {
      return false;
    }

    if (
      filters.propertyTypes.length > 0 &&
      !filters.propertyTypes.includes(record.Property_Type)
    ) {
      return false;
    }

    if (filters.minPrice !== null && record.Price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && record.Price > filters.maxPrice) {
      return false;
    }

    if (filters.bedrooms !== 'all') {
      if (filters.bedrooms === '5+') {
        if (record.Bedrooms < 5) return false;
      } else {
        const targetBeds = Number(filters.bedrooms);
        if (record.Bedrooms !== targetBeds) return false;
      }
    }

    if (filters.startDate && record.Sale_Date < filters.startDate) {
      return false;
    }

    if (filters.endDate && record.Sale_Date > filters.endDate) {
      return false;
    }

    if (filters.status !== 'all' && record.Status !== filters.status) {
      return false;
    }

    if (query) {
      const searchable = [
        record.Property_ID,
        record.Location,
        record.Property_Type,
        record.Status,
        record.Sale_Date,
        String(record.Bedrooms),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });
}

export function sortProperties(
  records: PropertyRecord[],
  field: SortField,
  direction: SortDirection
): PropertyRecord[] {
  const multiplier = direction === 'asc' ? 1 : -1;
  return [...records].sort((a, b) => {
    const valA = a[field];
    const valB = b[field];
    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * multiplier;
    }
    return String(valA).localeCompare(String(valB)) * multiplier;
  });
}

export function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

export function calculateKpis(records: PropertyRecord[]): KpiMetrics {
  const totalProperties = records.length;
  if (totalProperties === 0) {
    return {
      totalProperties: 0,
      totalSales: 0,
      avgPrice: 0,
      medianPrice: 0,
      avgPricePerSqFt: 0,
      totalRevenue: 0,
      totalPortfolioValue: 0,
      conversionRate: 0,
    };
  }

  const prices = records.map((r) => r.Price);
  const totalPortfolioValue = prices.reduce((sum, p) => sum + p, 0);
  const avgPrice = totalPortfolioValue / totalProperties;
  const medianPrice = calculateMedian(prices);
  const avgPricePerSqFt =
    records.reduce((sum, r) => sum + r.Price_Per_SqFt, 0) / totalProperties;

  const soldRecords = records.filter((r) => r.Status === 'Sold');
  const totalSales = soldRecords.length;
  const totalRevenue = soldRecords.reduce((sum, r) => sum + r.Price, 0);
  const conversionRate = (totalSales / totalProperties) * 100;

  return {
    totalProperties,
    totalSales,
    avgPrice,
    medianPrice,
    avgPricePerSqFt,
    totalRevenue,
    totalPortfolioValue,
    conversionRate,
  };
}

export function getMonthlySalesSeries(records: PropertyRecord[]): MonthlySalesPoint[] {
  const map = new Map<
    string,
    { salesCount: number; totalListings: number; revenue: number; priceSum: number }
  >();

  for (const r of records) {
    const month = r.Sale_Date.slice(0, 7);
    if (!month || month.length < 7) continue;
    const entry = map.get(month) ?? {
      salesCount: 0,
      totalListings: 0,
      revenue: 0,
      priceSum: 0,
    };
    entry.totalListings += 1;
    entry.priceSum += r.Price;
    if (r.Status === 'Sold') {
      entry.salesCount += 1;
      entry.revenue += r.Price;
    }
    map.set(month, entry);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      label: formatMonthLabel(month),
      salesCount: data.salesCount,
      totalListings: data.totalListings,
      revenue: data.revenue,
      avgPrice: data.totalListings > 0 ? data.priceSum / data.totalListings : 0,
    }));
}

export function getLocationMetrics(records: PropertyRecord[]): LocationMetric[] {
  const grouped = new Map<string, PropertyRecord[]>();
  for (const r of records) {
    const list = grouped.get(r.Location) ?? [];
    list.push(r);
    grouped.set(r.Location, list);
  }

  return Array.from(grouped.entries())
    .map(([location, items]) => {
      const prices = items.map((i) => i.Price);
      const soldItems = items.filter((i) => i.Status === 'Sold');
      const avgPrice = prices.reduce((s, p) => s + p, 0) / items.length;
      const avgPricePerSqFt =
        items.reduce((s, i) => s + i.Price_Per_SqFt, 0) / items.length;

      return {
        location,
        propertyCount: items.length,
        salesCount: soldItems.length,
        avgPrice,
        medianPrice: calculateMedian(prices),
        avgPricePerSqFt,
        totalRevenue: soldItems.reduce((s, i) => s + i.Price, 0),
        minPrice: Math.min(...prices),
        maxPrice: Math.max(...prices),
      };
    })
    .sort((a, b) => b.avgPrice - a.avgPrice);
}

export function getPropertyTypeMetrics(records: PropertyRecord[]): PropertyTypeMetric[] {
  const total = records.length;
  const grouped = new Map<string, PropertyRecord[]>();
  for (const r of records) {
    const list = grouped.get(r.Property_Type) ?? [];
    list.push(r);
    grouped.set(r.Property_Type, list);
  }

  return Array.from(grouped.entries())
    .map(([propertyType, items]) => {
      const soldItems = items.filter((i) => i.Status === 'Sold');
      return {
        propertyType,
        count: items.length,
        sharePct: total > 0 ? (items.length / total) * 100 : 0,
        salesCount: soldItems.length,
        revenue: soldItems.reduce((s, i) => s + i.Price, 0),
        avgPrice: items.reduce((s, i) => s + i.Price, 0) / items.length,
        avgPricePerSqFt:
          items.reduce((s, i) => s + i.Price_Per_SqFt, 0) / items.length,
      };
    })
    .sort((a, b) => b.count - a.count);
}

export function getPriceHistogram(
  records: PropertyRecord[],
  binCount = 8
): PriceHistogramBin[] {
  if (records.length === 0) return [];
  const prices = records.map((r) => r.Price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  if (minPrice === maxPrice) {
    return [
      {
        rangeLabel: formatCurrencyCompact(minPrice),
        min: minPrice,
        max: maxPrice,
        count: records.length,
        soldCount: records.filter((r) => r.Status === 'Sold').length,
      },
    ];
  }

  const rawStep = (maxPrice - minPrice) / binCount;
  const step = Math.max(25000, Math.ceil(rawStep / 25000) * 25000);
  const start = Math.floor(minPrice / 25000) * 25000;

  const bins: PriceHistogramBin[] = [];
  for (let i = 0; i < binCount; i++) {
    const binMin = start + i * step;
    const binMax = binMin + step;
    if (binMin > maxPrice && bins.length > 0) break;
    bins.push({
      rangeLabel: `${formatCurrencyCompact(binMin)}–${formatCurrencyCompact(binMax)}`,
      min: binMin,
      max: binMax,
      count: 0,
      soldCount: 0,
    });
  }

  for (const r of records) {
    let idx = Math.floor((r.Price - start) / step);
    if (idx < 0) idx = 0;
    if (idx >= bins.length) idx = bins.length - 1;
    bins[idx].count += 1;
    if (r.Status === 'Sold') {
      bins[idx].soldCount += 1;
    }
  }

  return bins;
}

export function getPriceVsAreaScatter(records: PropertyRecord[]): ScatterPoint[] {
  return records.map((r) => ({
    id: r.Property_ID,
    location: r.Location,
    propertyType: r.Property_Type,
    area: r.Area_SqFt,
    price: r.Price,
    pricePerSqFt: r.Price_Per_SqFt,
    status: r.Status,
  }));
}

export function generateInsights(records: PropertyRecord[]): MarketInsights {
  if (records.length === 0) {
    return {
      mostExpensiveLocation: null,
      mostAffordableLocation: null,
      mostPopularPropertyType: null,
      highestSalesMonth: null,
      locationAverages: [],
      topPricePerSqFtProperties: [],
      recommendations: [
        'No properties match the active filter criteria. Reset filters or upload a dataset to generate insights.',
      ],
    };
  }

  const locationMetrics = getLocationMetrics(records);
  const mostExpensiveLocation = locationMetrics[0] ?? null;
  const mostAffordableLocation = locationMetrics[locationMetrics.length - 1] ?? null;

  const typeMetrics = getPropertyTypeMetrics(records);
  const mostPopularPropertyType = typeMetrics[0] ?? null;

  const monthlySeries = getMonthlySalesSeries(records);
  const highestSalesMonth =
    [...monthlySeries].sort((a, b) =>
      b.salesCount !== a.salesCount ? b.salesCount - a.salesCount : b.revenue - a.revenue
    )[0] ?? null;

  const topPricePerSqFtProperties = [...records]
    .sort((a, b) => b.Price_Per_SqFt - a.Price_Per_SqFt)
    .slice(0, 5);

  const kpis = calculateKpis(records);
  const topRevenueType = [...typeMetrics].sort((a, b) => b.revenue - a.revenue)[0];
  const recommendations: string[] = [];

  if (mostExpensiveLocation && mostAffordableLocation && mostExpensiveLocation.location !== mostAffordableLocation.location) {
    const spreadRatio = mostExpensiveLocation.avgPrice / Math.max(1, mostAffordableLocation.avgPrice);
    recommendations.push(
      `${mostExpensiveLocation.location} commands the highest average valuation at ${formatCurrency(mostExpensiveLocation.avgPrice)} (${spreadRatio.toFixed(1)}x higher than ${mostAffordableLocation.location} at ${formatCurrency(mostAffordableLocation.avgPrice)}), signaling strong premium-tier pricing power.`
    );
  }

  if (mostPopularPropertyType) {
    recommendations.push(
      `${mostPopularPropertyType.propertyType} accounts for ${formatPercent(mostPopularPropertyType.sharePct)} of active inventory (${mostPopularPropertyType.count} properties), making it the core demand driver.${
        topRevenueType && topRevenueType.propertyType !== mostPopularPropertyType.propertyType
          ? ` However, ${topRevenueType.propertyType} leads closed revenue at ${formatCurrencyCompact(topRevenueType.revenue)}.`
          : ''
      }`
    );
  }

  if (highestSalesMonth) {
    recommendations.push(
      `Peak transaction velocity occurred in ${highestSalesMonth.label} with ${highestSalesMonth.salesCount} closed sales totaling ${formatCurrencyCompact(highestSalesMonth.revenue)} — align listing launches and marketing spend ahead of similar seasonal windows.`
    );
  }

  if (kpis.avgPrice > kpis.medianPrice * 1.08) {
    recommendations.push(
      `Average price (${formatCurrency(kpis.avgPrice)}) exceeds median price (${formatCurrency(kpis.medianPrice)}) by ${formatPercent(((kpis.avgPrice - kpis.medianPrice) / kpis.medianPrice) * 100)}, indicating high-value luxury listings pulling the portfolio mean upward.`
    );
  } else {
    recommendations.push(
      `Portfolio conversion stands at ${formatPercent(kpis.conversionRate)} (${kpis.totalSales} sold out of ${kpis.totalProperties} properties) with an average unit value of $${kpis.avgPricePerSqFt.toFixed(2)}/sq ft.`
    );
  }

  return {
    mostExpensiveLocation,
    mostAffordableLocation,
    mostPopularPropertyType,
    highestSalesMonth,
    locationAverages: locationMetrics,
    topPricePerSqFtProperties,
    recommendations,
  };
}
