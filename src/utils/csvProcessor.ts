import {
  CsvValidationReport,
  DashboardFilters,
  KpiMetrics,
  MarketInsights,
  PropertyRecord,
  PropertyStatus,
} from '../types/realEstate';
import { formatCurrency, formatCurrencyCompact, formatPercent } from './formatters';

export const REQUIRED_COLUMNS = [
  'Property_ID',
  'Location',
  'Property_Type',
  'Bedrooms',
  'Bathrooms',
  'Area_SqFt',
  'Price',
  'Price_Per_SqFt',
  'Sale_Date',
  'Status',
] as const;

export function parseCsvRows(csvText: string): string[][] {
  const cleanedText = csvText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < cleanedText.length; i++) {
    const char = cleanedText[i];
    const nextChar = cleanedText[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
        i++;
      } else if (char === '\n' || char === '\r') {
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell !== '')) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += char;
      }
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some((cell) => cell !== '')) {
      rows.push(currentRow);
    }
  }

  return rows;
}

function normalizeHeaderName(header: string): string {
  return header.trim().toLowerCase().replace(/[\s-]+/g, '_');
}

function parseNumericField(raw: string | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[$,\s]/g, '');
  if (cleaned === '') return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

function normalizeStatus(raw: string | undefined): {
  status: PropertyStatus;
  wasMissingOrNormalized: boolean;
} {
  const val = (raw ?? '').trim().toLowerCase();
  if (val === 'sold') return { status: 'Sold', wasMissingOrNormalized: false };
  if (val === 'pending') return { status: 'Pending', wasMissingOrNormalized: false };
  if (val === 'active' || val === 'available' || val === 'listed') {
    return { status: 'Active', wasMissingOrNormalized: val !== 'active' };
  }
  return { status: 'Active', wasMissingOrNormalized: true };
}

function normalizeDate(raw: string | undefined): string | null {
  const val = (raw ?? '').trim();
  if (!val) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  // Support MM/DD/YYYY or M/D/YYYY
  const slashMatch = val.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, mm, dd, yyyy] = slashMatch;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  const parsed = new Date(val);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

export function processCsvUpload(
  csvText: string,
  fileName = 'uploaded.csv'
): { records: PropertyRecord[]; report: CsvValidationReport } {
  const missingByColumn: Record<string, number> = {};
  for (const col of REQUIRED_COLUMNS) {
    missingByColumn[col] = 0;
  }

  const baseReport: CsvValidationReport = {
    fileName,
    totalRows: 0,
    validRows: 0,
    missingValueCount: 0,
    missingByColumn,
    duplicateCount: 0,
    duplicateIds: [],
    cleanedRowsRemoved: 0,
    imputedPricePerSqFtCount: 0,
    errors: [],
    warnings: [],
    isValid: false,
  };

  if (!csvText || !csvText.trim()) {
    baseReport.errors.push('The uploaded CSV file is empty.');
    return { records: [], report: baseReport };
  }

  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    baseReport.errors.push(
      'The CSV file must contain a header row and at least one data row.'
    );
    return { records: [], report: baseReport };
  }

  const rawHeaders = rows[0];
  const headerIndexMap = new Map<string, number>();
  rawHeaders.forEach((h, idx) => {
    headerIndexMap.set(normalizeHeaderName(h), idx);
  });

  const columnIndices: Record<string, number> = {};
  const missingHeaders: string[] = [];

  for (const req of REQUIRED_COLUMNS) {
    const idx = headerIndexMap.get(normalizeHeaderName(req));
    if (idx === undefined) {
      missingHeaders.push(req);
    } else {
      columnIndices[req] = idx;
    }
  }

  if (missingHeaders.length > 0) {
    baseReport.errors.push(
      `Missing required column(s): ${missingHeaders.join(', ')}. Expected schema: ${REQUIRED_COLUMNS.join(', ')}.`
    );
    return { records: [], report: baseReport };
  }

  const dataRows = rows.slice(1);
  baseReport.totalRows = dataRows.length;

  const seenIds = new Set<string>();
  const validRecords: PropertyRecord[] = [];

  dataRows.forEach((row, rowIdx) => {
    const getCell = (col: string): string => (row[columnIndices[col]] ?? '').trim();

    let rowHasMissing = false;
    for (const col of REQUIRED_COLUMNS) {
      if (getCell(col) === '') {
        missingByColumn[col] += 1;
        baseReport.missingValueCount += 1;
        rowHasMissing = true;
      }
    }

    let propertyId = getCell('Property_ID');
    if (!propertyId) {
      propertyId = `ROW-${rowIdx + 2}`;
    }

    if (seenIds.has(propertyId)) {
      baseReport.duplicateCount += 1;
      baseReport.duplicateIds.push(propertyId);
      baseReport.cleanedRowsRemoved += 1;
      return;
    }

    const location = getCell('Location');
    const propertyType = getCell('Property_Type') || 'Single Family';
    const bedrooms = parseNumericField(getCell('Bedrooms'));
    const bathrooms = parseNumericField(getCell('Bathrooms'));
    const areaSqFt = parseNumericField(getCell('Area_SqFt'));
    const price = parseNumericField(getCell('Price'));
    let pricePerSqFt = parseNumericField(getCell('Price_Per_SqFt'));
    const saleDate = normalizeDate(getCell('Sale_Date'));
    const statusInfo = normalizeStatus(getCell('Status'));

    // Cannot clean rows missing core dimensions
    if (
      !location ||
      price === null ||
      price <= 0 ||
      areaSqFt === null ||
      areaSqFt <= 0 ||
      !saleDate
    ) {
      baseReport.cleanedRowsRemoved += 1;
      if (baseReport.warnings.length < 8) {
        baseReport.warnings.push(
          `Row ${rowIdx + 2} (${propertyId}) removed during cleaning due to missing or invalid Location, Price, Area_SqFt, or Sale_Date.`
        );
      }
      return;
    }

    // Impute missing or invalid Price_Per_SqFt from Price / Area_SqFt
    if (pricePerSqFt === null || pricePerSqFt <= 0) {
      pricePerSqFt = Number((price / areaSqFt).toFixed(2));
      baseReport.imputedPricePerSqFtCount += 1;
    }

    const cleanedBedrooms = bedrooms !== null && bedrooms >= 0 ? Math.round(bedrooms) : 3;
    const cleanedBathrooms =
      bathrooms !== null && bathrooms >= 0 ? Math.round(bathrooms * 2) / 2 : 2;

    if (rowHasMissing && baseReport.warnings.length < 8) {
      baseReport.warnings.push(
        `Row ${rowIdx + 2} (${propertyId}) had missing optional/derived field(s) normalized during data cleaning.`
      );
    }

    seenIds.add(propertyId);
    validRecords.push({
      Property_ID: propertyId,
      Location: location,
      Property_Type: propertyType,
      Bedrooms: cleanedBedrooms,
      Bathrooms: cleanedBathrooms,
      Area_SqFt: areaSqFt,
      Price: price,
      Price_Per_SqFt: pricePerSqFt,
      Sale_Date: saleDate,
      Status: statusInfo.status,
    });
  });

  if (validRecords.length === 0) {
    baseReport.errors.push(
      'No valid property records remained after validation and cleaning.'
    );
    return { records: [], report: baseReport };
  }

  if (baseReport.duplicateCount > 0) {
    baseReport.warnings.unshift(
      `Removed ${baseReport.duplicateCount} duplicate Property_ID record(s): ${baseReport.duplicateIds
        .slice(0, 5)
        .join(', ')}${baseReport.duplicateIds.length > 5 ? '...' : ''}.`
    );
  }

  baseReport.validRows = validRecords.length;
  baseReport.isValid = true;
  return { records: validRecords, report: baseReport };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function recordsToCsv(records: PropertyRecord[]): string {
  const header = REQUIRED_COLUMNS.join(',');
  const lines = records.map((r) =>
    [
      escapeCsvCell(r.Property_ID),
      escapeCsvCell(r.Location),
      escapeCsvCell(r.Property_Type),
      r.Bedrooms,
      r.Bathrooms,
      r.Area_SqFt,
      r.Price,
      r.Price_Per_SqFt,
      escapeCsvCell(r.Sale_Date),
      escapeCsvCell(r.Status),
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export function triggerFileDownload(
  content: string,
  filename: string,
  mimeType = 'text/csv;charset=utf-8;'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildDashboardReportMarkdown(
  kpis: KpiMetrics,
  insights: MarketInsights,
  filters: DashboardFilters,
  datasetLabel: string
): string {
  const generatedAt = new Date().toISOString();
  const lines: string[] = [
    '# Real Estate Market Analytics — Executive BI Report',
    '',
    `**Generated:** ${generatedAt}`,
    `**Dataset:** ${datasetLabel}`,
    `**Active Filters:** Locations=${
      filters.locations.length ? filters.locations.join('; ') : 'All'
    } | Property Types=${
      filters.propertyTypes.length ? filters.propertyTypes.join('; ') : 'All'
    } | Bedrooms=${filters.bedrooms} | Status=${filters.status} | Date=${
      filters.startDate || 'Start'
    } to ${filters.endDate || 'End'}`,
    '',
    '## 1. Key Performance Indicators',
    `- **Total Properties:** ${kpis.totalProperties}`,
    `- **Total Closed Sales:** ${kpis.totalSales} (${formatPercent(kpis.conversionRate)} conversion)`,
    `- **Total Closed Revenue:** ${formatCurrency(kpis.totalRevenue)} (${formatCurrencyCompact(kpis.totalRevenue)})`,
    `- **Average Property Price:** ${formatCurrency(kpis.avgPrice)}`,
    `- **Median Property Price:** ${formatCurrency(kpis.medianPrice)}`,
    `- **Average Price per Sq Ft:** $${kpis.avgPricePerSqFt.toFixed(2)}`,
    '',
    '## 2. Executive Market Insights',
    `- **Most Expensive Location:** ${
      insights.mostExpensiveLocation
        ? `${insights.mostExpensiveLocation.location} (${formatCurrency(insights.mostExpensiveLocation.avgPrice)} avg)`
        : 'N/A'
    }`,
    `- **Most Affordable Location:** ${
      insights.mostAffordableLocation
        ? `${insights.mostAffordableLocation.location} (${formatCurrency(insights.mostAffordableLocation.avgPrice)} avg)`
        : 'N/A'
    }`,
    `- **Most Popular Property Type:** ${
      insights.mostPopularPropertyType
        ? `${insights.mostPopularPropertyType.propertyType} (${insights.mostPopularPropertyType.count} listings, ${formatPercent(insights.mostPopularPropertyType.sharePct)})`
        : 'N/A'
    }`,
    `- **Highest Sales Month:** ${
      insights.highestSalesMonth
        ? `${insights.highestSalesMonth.label} (${insights.highestSalesMonth.salesCount} sold, ${formatCurrency(insights.highestSalesMonth.revenue)})`
        : 'N/A'
    }`,
    '',
    '## 3. Average Property Price by Location',
    '| Location | Properties | Sold | Avg Price | Median Price | Avg $/SqFt | Closed Revenue |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...insights.locationAverages.map(
      (loc) =>
        `| ${loc.location} | ${loc.propertyCount} | ${loc.salesCount} | ${formatCurrency(loc.avgPrice)} | ${formatCurrency(loc.medianPrice)} | $${loc.avgPricePerSqFt.toFixed(2)} | ${formatCurrency(loc.totalRevenue)} |`
    ),
    '',
    '## 4. Top Properties by Price per Sq Ft',
    '| Property ID | Location | Type | Area (SqFt) | Price | Price/SqFt | Status |',
    '| --- | --- | --- | ---: | ---: | ---: | --- |',
    ...insights.topPricePerSqFtProperties.map(
      (p) =>
        `| ${p.Property_ID} | ${p.Location} | ${p.Property_Type} | ${p.Area_SqFt} | ${formatCurrency(p.Price)} | $${p.Price_Per_SqFt.toFixed(2)} | ${p.Status} |`
    ),
    '',
    '## 5. Strategic Recommendations',
    ...insights.recommendations.map((rec) => `- ${rec}`),
    '',
  ];

  return lines.join('\n');
}
