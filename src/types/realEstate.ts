export type PropertyStatus = 'Sold' | 'Pending' | 'Active';

export type PropertyType =
  | 'Single Family'
  | 'Condo'
  | 'Townhouse'
  | 'Multi-Family'
  | 'Luxury Villa';

export interface PropertyRecord {
  Property_ID: string;
  Location: string;
  Property_Type: string;
  Bedrooms: number;
  Bathrooms: number;
  Area_SqFt: number;
  Price: number;
  Price_Per_SqFt: number;
  Sale_Date: string; // YYYY-MM-DD
  Status: PropertyStatus;
}

export type PageId =
  | 'overview'
  | 'property-analysis'
  | 'location-analysis'
  | 'sales-trends'
  | 'data-management'
  | 'insights';

export interface DashboardFilters {
  locations: string[];
  propertyTypes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  bedrooms: string; // 'all' | '1' | '2' | '3' | '4' | '5+'
  startDate: string;
  endDate: string;
  searchQuery: string;
  status: 'all' | PropertyStatus;
}

export interface KpiMetrics {
  totalProperties: number;
  totalSales: number;
  avgPrice: number;
  medianPrice: number;
  avgPricePerSqFt: number;
  totalRevenue: number;
  totalPortfolioValue: number;
  conversionRate: number;
}

export interface MonthlySalesPoint {
  month: string; // YYYY-MM
  label: string; // e.g., Jan 2025
  salesCount: number;
  totalListings: number;
  revenue: number;
  avgPrice: number;
}

export interface LocationMetric {
  location: string;
  propertyCount: number;
  salesCount: number;
  avgPrice: number;
  medianPrice: number;
  avgPricePerSqFt: number;
  totalRevenue: number;
  minPrice: number;
  maxPrice: number;
}

export interface PropertyTypeMetric {
  propertyType: string;
  count: number;
  sharePct: number;
  salesCount: number;
  revenue: number;
  avgPrice: number;
  avgPricePerSqFt: number;
}

export interface PriceHistogramBin {
  rangeLabel: string;
  min: number;
  max: number;
  count: number;
  soldCount: number;
}

export interface ScatterPoint {
  id: string;
  location: string;
  propertyType: string;
  area: number;
  price: number;
  pricePerSqFt: number;
  status: PropertyStatus;
}

export interface MarketInsights {
  mostExpensiveLocation: LocationMetric | null;
  mostAffordableLocation: LocationMetric | null;
  mostPopularPropertyType: PropertyTypeMetric | null;
  highestSalesMonth: MonthlySalesPoint | null;
  locationAverages: LocationMetric[];
  topPricePerSqFtProperties: PropertyRecord[];
  recommendations: string[];
}

export interface CsvValidationReport {
  fileName: string;
  totalRows: number;
  validRows: number;
  missingValueCount: number;
  missingByColumn: Record<string, number>;
  duplicateCount: number;
  duplicateIds: string[];
  cleanedRowsRemoved: number;
  imputedPricePerSqFtCount: number;
  errors: string[];
  warnings: string[];
  isValid: boolean;
}

export type SortField =
  | 'Property_ID'
  | 'Location'
  | 'Property_Type'
  | 'Bedrooms'
  | 'Area_SqFt'
  | 'Price'
  | 'Price_Per_SqFt'
  | 'Sale_Date'
  | 'Status';

export type SortDirection = 'asc' | 'desc';

export interface SavedPreferences {
  activePage: PageId;
  filters: DashboardFilters;
  sortField: SortField;
  sortDirection: SortDirection;
}
