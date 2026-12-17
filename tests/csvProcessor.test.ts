import { describe, expect, it } from 'vitest';
import { processCsvUpload, recordsToCsv } from '../src/utils/csvProcessor';
import { SAMPLE_REAL_ESTATE_DATA } from '../src/data/sampleDataset';

describe('CSV Upload, Validation, and Cleaning Engine', () => {
  it('round-trips the synthetic sample dataset cleanly with zero errors', () => {
    const csv = recordsToCsv(SAMPLE_REAL_ESTATE_DATA);
    const { records, report } = processCsvUpload(csv, 'sample.csv');
    expect(report.isValid).toBe(true);
    expect(report.errors).toHaveLength(0);
    expect(records).toHaveLength(SAMPLE_REAL_ESTATE_DATA.length);
    expect(report.duplicateCount).toBe(0);
  });

  it('rejects empty CSV files and missing required columns', () => {
    const emptyResult = processCsvUpload('', 'empty.csv');
    expect(emptyResult.report.isValid).toBe(false);
    expect(emptyResult.report.errors[0]).toMatch(/empty/i);

    const missingColCsv = 'Property_ID,Location,Price\nP1,"Austin, TX",500000';
    const badSchemaResult = processCsvUpload(missingColCsv, 'bad.csv');
    expect(badSchemaResult.report.isValid).toBe(false);
    expect(badSchemaResult.report.errors[0]).toMatch(/Missing required column/i);
  });

  it('detects duplicates, imputes Price_Per_SqFt, cleans invalid rows, and handles quoted commas', () => {
    const messyCsv = [
      'Property_ID,Location,Property_Type,Bedrooms,Bathrooms,Area_SqFt,Price,Price_Per_SqFt,Sale_Date,Status',
      'X-1,"Austin, TX",Single Family,3,2,2000,"$500,000",,04/15/2025,sold',
      'X-1,"Austin, TX",Single Family,3,2,2000,500000,250,2025-04-15,Sold',
      'X-2,"Seattle, WA",Condo,2,1,1000,0,0,2025-05-01,Active',
    ].join('\n');

    const { records, report } = processCsvUpload(messyCsv, 'messy.csv');
    expect(report.isValid).toBe(true);
    expect(records).toHaveLength(1);
    expect(records[0].Location).toBe('Austin, TX');
    expect(records[0].Price).toBe(500000);
    expect(records[0].Price_Per_SqFt).toBe(250);
    expect(records[0].Sale_Date).toBe('2025-04-15');
    expect(records[0].Status).toBe('Sold');
    expect(report.duplicateCount).toBe(1);
    expect(report.imputedPricePerSqFtCount).toBe(1);
    expect(report.cleanedRowsRemoved).toBe(2);
  });
});
