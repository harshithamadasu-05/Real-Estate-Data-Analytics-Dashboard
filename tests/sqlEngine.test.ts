import { describe, expect, it } from 'vitest';
import { SAMPLE_REAL_ESTATE_DATA } from '../src/data/sampleDataset';
import { executeSqlQuery } from '../src/utils/sqlEngine';

describe('In-Browser SQL Analytics Engine', () => {
  it('supports SELECT with WHERE, ORDER BY, and LIMIT', () => {
    const res = executeSqlQuery(
      SAMPLE_REAL_ESTATE_DATA,
      "SELECT Property_ID, Location, Price FROM properties WHERE Status = 'Sold' AND Price > 500000 ORDER BY Price DESC LIMIT 5"
    );
    expect(res.error).toBeUndefined();
    expect(res.rows).toHaveLength(5);
    expect(res.columns).toEqual(['Property_ID', 'Location', 'Price']);
    for (let i = 1; i < res.rows.length; i++) {
      expect(Number(res.rows[i - 1].Price)).toBeGreaterThanOrEqual(Number(res.rows[i].Price));
    }
  });

  it('supports GROUP BY with COUNT, AVG, and SUM aggregates', () => {
    const res = executeSqlQuery(
      SAMPLE_REAL_ESTATE_DATA,
      'SELECT Location, COUNT(*) AS Listings, AVG(Price) AS Avg_Price, SUM(Price) AS Total_Vol FROM properties GROUP BY Location ORDER BY Avg_Price DESC'
    );
    expect(res.error).toBeUndefined();
    expect(res.rows.length).toBe(8);
    const totalCount = res.rows.reduce((s, r) => s + Number(r.Listings), 0);
    expect(totalCount).toBe(SAMPLE_REAL_ESTATE_DATA.length);
  });

  it('returns clear errors on unknown tables or invalid columns', () => {
    const badTable = executeSqlQuery(SAMPLE_REAL_ESTATE_DATA, 'SELECT * FROM unknown_table');
    expect(badTable.error).toMatch(/Unknown table/i);

    const badCol = executeSqlQuery(
      SAMPLE_REAL_ESTATE_DATA,
      'SELECT Missing_Col FROM properties'
    );
    expect(badCol.error).toMatch(/Unknown column/i);
  });
});
