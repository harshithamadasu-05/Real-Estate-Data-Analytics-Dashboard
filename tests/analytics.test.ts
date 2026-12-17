import { describe, expect, it } from 'vitest';
import { SAMPLE_REAL_ESTATE_DATA } from '../src/data/sampleDataset';
import {
  applyFilters,
  calculateKpis,
  calculateMedian,
  generateInsights,
  getDefaultFilters,
  getLocationMetrics,
  getMonthlySalesSeries,
  getPriceHistogram,
  getPropertyTypeMetrics,
} from '../src/utils/analytics';
import { PropertyRecord } from '../src/types/realEstate';

const MOCK_RECORDS: PropertyRecord[] = [
  {
    Property_ID: 'P-1',
    Location: 'Austin, TX',
    Property_Type: 'Single Family',
    Bedrooms: 3,
    Bathrooms: 2,
    Area_SqFt: 2000,
    Price: 400000,
    Price_Per_SqFt: 200,
    Sale_Date: '2025-03-10',
    Status: 'Sold',
  },
  {
    Property_ID: 'P-2',
    Location: 'Boston, MA',
    Property_Type: 'Condo',
    Bedrooms: 2,
    Bathrooms: 2,
    Area_SqFt: 1000,
    Price: 600000,
    Price_Per_SqFt: 600,
    Sale_Date: '2025-03-20',
    Status: 'Sold',
  },
  {
    Property_ID: 'P-3',
    Location: 'Austin, TX',
    Property_Type: 'Luxury Villa',
    Bedrooms: 5,
    Bathrooms: 4.5,
    Area_SqFt: 4000,
    Price: 1200000,
    Price_Per_SqFt: 300,
    Sale_Date: '2025-04-05',
    Status: 'Active',
  },
  {
    Property_ID: 'P-4',
    Location: 'Denver, CO',
    Property_Type: 'Townhouse',
    Bedrooms: 3,
    Bathrooms: 2.5,
    Area_SqFt: 1800,
    Price: 540000,
    Price_Per_SqFt: 300,
    Sale_Date: '2025-04-18',
    Status: 'Pending',
  },
];

describe('Sample Dataset & Analytics Engine', () => {
  it('provides at least 200 deterministic synthetic records with valid fields', () => {
    expect(SAMPLE_REAL_ESTATE_DATA.length).toBeGreaterThanOrEqual(200);
    for (const r of SAMPLE_REAL_ESTATE_DATA) {
      expect(r.Property_ID).toMatch(/^SYN-/);
      expect(r.Price).toBeGreaterThan(0);
      expect(r.Area_SqFt).toBeGreaterThan(0);
      expect(r.Price_Per_SqFt).toBeGreaterThan(0);
    }
  });

  it('computes exact median for odd and even arrays', () => {
    expect(calculateMedian([])).toBe(0);
    expect(calculateMedian([100, 300, 200])).toBe(200);
    expect(calculateMedian([100, 400, 200, 300])).toBe(250);
  });

  it('calculates all 6 KPIs accurately from records', () => {
    const kpis = calculateKpis(MOCK_RECORDS);
    expect(kpis.totalProperties).toBe(4);
    expect(kpis.totalSales).toBe(2);
    expect(kpis.totalRevenue).toBe(1000000);
    expect(kpis.avgPrice).toBe(685000);
    expect(kpis.medianPrice).toBe(570000);
    expect(kpis.avgPricePerSqFt).toBe(350);
  });

  it('handles empty record arrays cleanly in KPIs and insights', () => {
    const emptyKpis = calculateKpis([]);
    expect(emptyKpis.totalProperties).toBe(0);
    expect(emptyKpis.totalRevenue).toBe(0);
    const emptyInsights = generateInsights([]);
    expect(emptyInsights.mostExpensiveLocation).toBeNull();
    expect(emptyInsights.recommendations.length).toBeGreaterThan(0);
  });

  it('filters records across location, property type, price range, bedrooms, and dates', () => {
    const base = getDefaultFilters(MOCK_RECORDS);

    expect(applyFilters(MOCK_RECORDS, { ...base, locations: ['Austin, TX'] })).toHaveLength(2);
    expect(applyFilters(MOCK_RECORDS, { ...base, propertyTypes: ['Condo'] })).toHaveLength(1);
    expect(applyFilters(MOCK_RECORDS, { ...base, minPrice: 550000, maxPrice: 700000 })).toHaveLength(1);
    expect(applyFilters(MOCK_RECORDS, { ...base, bedrooms: '5+' })).toHaveLength(1);
    expect(
      applyFilters(MOCK_RECORDS, { ...base, startDate: '2025-04-01', endDate: '2025-04-30' })
    ).toHaveLength(2);
  });

  it('generates monthly series, location metrics, property type shares, and histogram bins', () => {
    const monthly = getMonthlySalesSeries(MOCK_RECORDS);
    expect(monthly).toHaveLength(2);
    expect(monthly[0].salesCount).toBe(2);
    expect(monthly[0].revenue).toBe(1000000);

    const locations = getLocationMetrics(MOCK_RECORDS);
    expect(locations[0].location).toBe('Austin, TX');

    const types = getPropertyTypeMetrics(MOCK_RECORDS);
    const totalShare = types.reduce((s, t) => s + t.sharePct, 0);
    expect(totalShare).toBeCloseTo(100, 5);

    const bins = getPriceHistogram(MOCK_RECORDS, 4);
    const totalBinned = bins.reduce((s, b) => s + b.count, 0);
    expect(totalBinned).toBe(MOCK_RECORDS.length);
  });

  it('produces accurate business insights from records', () => {
    const insights = generateInsights(MOCK_RECORDS);
    expect(insights.mostExpensiveLocation?.location).toBe('Austin, TX');
    expect(insights.mostAffordableLocation?.location).toBe('Denver, CO');
    expect(insights.highestSalesMonth?.month).toBe('2025-03');
    expect(insights.topPricePerSqFtProperties[0].Property_ID).toBe('P-2');
  });
});
