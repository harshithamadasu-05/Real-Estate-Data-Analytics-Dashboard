import { PropertyRecord } from '../types/realEstate';

export interface SqlQueryResult {
  columns: string[];
  rows: Array<Record<string, string | number>>;
  executionMs: number;
  error?: string;
}

export interface SqlPreset {
  id: string;
  title: string;
  description: string;
  sql: string;
}

export const SQL_PRESETS: SqlPreset[] = [
  {
    id: 'location-summary',
    title: 'Location Pricing & Revenue Summary',
    description: 'Average price, price/sq ft, and closed revenue grouped by city.',
    sql: `SELECT Location, COUNT(*) AS Total_Listings, AVG(Price) AS Avg_Price, AVG(Price_Per_SqFt) AS Avg_SqFt_Price, SUM(Price) AS Total_Volume
FROM properties
GROUP BY Location
ORDER BY Avg_Price DESC`,
  },
  {
    id: 'sold-by-type',
    title: 'Closed Sales by Property Type',
    description: 'Filter to Sold properties and rank property types by revenue.',
    sql: `SELECT Property_Type, COUNT(*) AS Units_Sold, AVG(Price) AS Avg_Sale_Price, SUM(Price) AS Closed_Revenue
FROM properties
WHERE Status = 'Sold'
GROUP BY Property_Type
ORDER BY Closed_Revenue DESC`,
  },
  {
    id: 'top-ppsf',
    title: 'Top 10 Highest Price per Sq Ft',
    description: 'Identify luxury outliers commanding the highest unit pricing.',
    sql: `SELECT Property_ID, Location, Property_Type, Area_SqFt, Price, Price_Per_SqFt, Status
FROM properties
ORDER BY Price_Per_SqFt DESC
LIMIT 10`,
  },
  {
    id: 'bedroom-tiers',
    title: 'Bedroom Tier Valuation',
    description: 'Compare average price and square footage across bedroom counts.',
    sql: `SELECT Bedrooms, COUNT(*) AS Listings, AVG(Area_SqFt) AS Avg_SqFt, AVG(Price) AS Avg_Price
FROM properties
GROUP BY Bedrooms
ORDER BY Bedrooms ASC`,
  },
  {
    id: 'active-high-value',
    title: 'Active Inventory Above $750K',
    description: 'Screen active listings priced over $750,000 for executive review.',
    sql: `SELECT Property_ID, Location, Property_Type, Bedrooms, Area_SqFt, Price, Sale_Date
FROM properties
WHERE Status = 'Active' AND Price >= 750000
ORDER BY Price DESC
LIMIT 20`,
  },
];

export const SQL_SCHEMA_DDL = `-- PostgreSQL / SQLite Compatible Schema for Real Estate Analytics
CREATE TABLE IF NOT EXISTS properties (
  Property_ID VARCHAR(32) PRIMARY KEY,
  Location VARCHAR(100) NOT NULL,
  Property_Type VARCHAR(50) NOT NULL,
  Bedrooms INTEGER NOT NULL CHECK (Bedrooms >= 0),
  Bathrooms NUMERIC(3,1) NOT NULL CHECK (Bathrooms >= 0),
  Area_SqFt INTEGER NOT NULL CHECK (Area_SqFt > 0),
  Price NUMERIC(14,2) NOT NULL CHECK (Price > 0),
  Price_Per_SqFt NUMERIC(10,2) NOT NULL CHECK (Price_Per_SqFt > 0),
  Sale_Date DATE NOT NULL,
  Status VARCHAR(20) NOT NULL CHECK (Status IN ('Sold', 'Pending', 'Active'))
);

CREATE INDEX idx_properties_location ON properties(Location);
CREATE INDEX idx_properties_type ON properties(Property_Type);
CREATE INDEX idx_properties_sale_date ON properties(Sale_Date);
CREATE INDEX idx_properties_status ON properties(Status);`;

const ALL_COLUMNS = [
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
];

function resolveColumnName(input: string): string | null {
  const trimmed = input.trim();
  const match = ALL_COLUMNS.find((c) => c.toLowerCase() === trimmed.toLowerCase());
  return match ?? null;
}

function splitTopLevelComma(expr: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let inQuote = false;
  let quoteChar = '';

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (inQuote) {
      current += ch;
      if (ch === quoteChar) inQuote = false;
    } else if (ch === "'" || ch === '"') {
      inQuote = true;
      quoteChar = ch;
      current += ch;
    } else if (ch === '(') {
      depth++;
      current += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseValueLiteral(raw: string): string | number {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"'))
  ) {
    return trimmed.slice(1, -1);
  }
  const num = Number(trimmed);
  return Number.isFinite(num) && trimmed !== '' ? num : trimmed;
}

function evaluateCondition(record: PropertyRecord, condition: string): boolean {
  const trimmed = condition.trim();
  if (!trimmed) return true;

  // Handle IN (...)
  const inMatch = trimmed.match(/^([a-zA-Z_]+)\s+IN\s*\((.+)\)$/i);
  if (inMatch) {
    const col = resolveColumnName(inMatch[1]);
    if (!col) throw new Error(`Unknown column in WHERE clause: ${inMatch[1]}`);
    const values = splitTopLevelComma(inMatch[2]).map(parseValueLiteral);
    const val = record[col as keyof PropertyRecord];
    return values.some((v) => String(v).toLowerCase() === String(val).toLowerCase());
  }

  // Handle LIKE
  const likeMatch = trimmed.match(/^([a-zA-Z_]+)\s+LIKE\s+(.+)$/i);
  if (likeMatch) {
    const col = resolveColumnName(likeMatch[1]);
    if (!col) throw new Error(`Unknown column in WHERE clause: ${likeMatch[1]}`);
    const pattern = String(parseValueLiteral(likeMatch[2]))
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/%/g, '.*')
      .replace(/_/g, '.');
    const regex = new RegExp(`^${pattern}$`, 'i');
    return regex.test(String(record[col as keyof PropertyRecord]));
  }

  const opMatch = trimmed.match(/^([a-zA-Z_]+)\s*(>=|<=|!=|<>|=|>|<)\s*(.+)$/);
  if (!opMatch) {
    throw new Error(`Unsupported WHERE expression: "${trimmed}"`);
  }

  const [, rawCol, op, rawVal] = opMatch;
  const col = resolveColumnName(rawCol);
  if (!col) throw new Error(`Unknown column in WHERE clause: ${rawCol}`);

  const recordVal = record[col as keyof PropertyRecord];
  const targetVal = parseValueLiteral(rawVal);

  const bothNumbers =
    typeof recordVal === 'number' && typeof targetVal === 'number';
  const left = bothNumbers ? recordVal : String(recordVal).toLowerCase();
  const right = bothNumbers ? targetVal : String(targetVal).toLowerCase();

  switch (op) {
    case '=':
      return left === right;
    case '!=':
    case '<>':
      return left !== right;
    case '>':
      return left > right;
    case '>=':
      return left >= right;
    case '<':
      return left < right;
    case '<=':
      return left <= right;
    default:
      return false;
  }
}

function filterByWhere(records: PropertyRecord[], whereClause: string): PropertyRecord[] {
  if (!whereClause.trim()) return records;
  // Support OR groups of AND clauses
  const orGroups = whereClause.split(/\s+OR\s+/i);
  return records.filter((rec) =>
    orGroups.some((orPart) => {
      const andParts = orPart.split(/\s+AND\s+/i);
      return andParts.every((cond) => evaluateCondition(rec, cond));
    })
  );
}

interface SelectSpec {
  outputName: string;
  aggFn?: 'COUNT' | 'AVG' | 'SUM' | 'MIN' | 'MAX';
  column?: string; // '*' or PropertyRecord key
}

function parseSelectItems(selectClause: string): SelectSpec[] {
  if (selectClause.trim() === '*') {
    return ALL_COLUMNS.map((c) => ({ outputName: c, column: c }));
  }

  const items = splitTopLevelComma(selectClause);
  return items.map((item) => {
    const aliasMatch = item.match(/^(.+?)\s+AS\s+([a-zA-Z0-9_]+)$/i);
    const expr = (aliasMatch ? aliasMatch[1] : item).trim();
    const alias = aliasMatch ? aliasMatch[2].trim() : undefined;

    const aggMatch = expr.match(/^(COUNT|AVG|SUM|MIN|MAX)\s*\(\s*(\*|[a-zA-Z_]+)\s*\)$/i);
    if (aggMatch) {
      const aggFn = aggMatch[1].toUpperCase() as SelectSpec['aggFn'];
      const target = aggMatch[2].trim();
      if (target === '*') {
        return { outputName: alias ?? expr, aggFn, column: '*' };
      }
      const resolved = resolveColumnName(target);
      if (!resolved) throw new Error(`Unknown column in aggregate: ${target}`);
      return { outputName: alias ?? `${aggFn}_${resolved}`, aggFn, column: resolved };
    }

    const resolved = resolveColumnName(expr);
    if (!resolved) throw new Error(`Unknown column in SELECT: ${expr}`);
    return { outputName: alias ?? resolved, column: resolved };
  });
}

function computeAggregate(
  group: PropertyRecord[],
  aggFn: NonNullable<SelectSpec['aggFn']>,
  column: string
): number {
  if (aggFn === 'COUNT') {
    return group.length;
  }
  const nums = group
    .map((r) => r[column as keyof PropertyRecord])
    .filter((v): v is number => typeof v === 'number');
  if (nums.length === 0) return 0;

  switch (aggFn) {
    case 'SUM':
      return Number(nums.reduce((s, n) => s + n, 0).toFixed(2));
    case 'AVG':
      return Number((nums.reduce((s, n) => s + n, 0) / nums.length).toFixed(2));
    case 'MIN':
      return Math.min(...nums);
    case 'MAX':
      return Math.max(...nums);
  }
}

export function executeSqlQuery(
  records: PropertyRecord[],
  rawSql: string
): SqlQueryResult {
  const start = performance.now();
  try {
    const sql = rawSql.trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
    if (!sql) {
      return { columns: [], rows: [], executionMs: 0, error: 'SQL query is empty.' };
    }

    const match = sql.match(
      /^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_]+)(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i
    );

    if (!match) {
      return {
        columns: [],
        rows: [],
        executionMs: 0,
        error:
          'Invalid SQL syntax. Supported structure: SELECT ... FROM properties [WHERE ...] [GROUP BY ...] [ORDER BY ...] [LIMIT n]',
      };
    }

    const [, selectClause, tableName, whereClause = '', groupByClause = '', orderByClause = '', limitStr] =
      match;

    if (tableName.toLowerCase() !== 'properties') {
      return {
        columns: [],
        rows: [],
        executionMs: 0,
        error: `Unknown table "${tableName}". Query against the active "properties" table.`,
      };
    }

    const selectSpecs = parseSelectItems(selectClause);
    const filtered = filterByWhere(records, whereClause);
    const hasAggregates = selectSpecs.some((s) => Boolean(s.aggFn));

    let resultRows: Array<Record<string, string | number>> = [];

    if (groupByClause.trim() || hasAggregates) {
      const groupCols = groupByClause.trim()
        ? splitTopLevelComma(groupByClause).map((c) => {
            const resolved = resolveColumnName(c);
            if (!resolved) throw new Error(`Unknown column in GROUP BY: ${c}`);
            return resolved;
          })
        : [];

      const groups = new Map<string, PropertyRecord[]>();
      for (const rec of filtered) {
        const key =
          groupCols.length > 0
            ? groupCols.map((c) => String(rec[c as keyof PropertyRecord])).join('||')
            : '__ALL__';
        const list = groups.get(key) ?? [];
        list.push(rec);
        groups.set(key, list);
      }

      if (groups.size === 0 && groupCols.length === 0) {
        // Pure aggregate over 0 rows
        const emptyRow: Record<string, string | number> = {};
        for (const spec of selectSpecs) {
          emptyRow[spec.outputName] = spec.aggFn ? 0 : '';
        }
        resultRows.push(emptyRow);
      } else {
        for (const group of groups.values()) {
          const rowObj: Record<string, string | number> = {};
          for (const spec of selectSpecs) {
            if (spec.aggFn && spec.column) {
              rowObj[spec.outputName] = computeAggregate(group, spec.aggFn, spec.column);
            } else if (spec.column) {
              rowObj[spec.outputName] = group[0][spec.column as keyof PropertyRecord];
            }
          }
          resultRows.push(rowObj);
        }
      }
    } else {
      resultRows = filtered.map((rec) => {
        const rowObj: Record<string, string | number> = {};
        for (const spec of selectSpecs) {
          if (spec.column) {
            rowObj[spec.outputName] = rec[spec.column as keyof PropertyRecord];
          }
        }
        return rowObj;
      });
    }

    if (orderByClause.trim()) {
      const orderSpecs = splitTopLevelComma(orderByClause).map((part) => {
        const m = part.trim().match(/^([a-zA-Z0-9_]+)(?:\s+(ASC|DESC))?$/i);
        if (!m) throw new Error(`Invalid ORDER BY clause: ${part}`);
        return { col: m[1], dir: (m[2] ?? 'ASC').toUpperCase() };
      });

      resultRows.sort((a, b) => {
        for (const { col, dir } of orderSpecs) {
          const actualKey =
            Object.keys(a).find((k) => k.toLowerCase() === col.toLowerCase()) ?? col;
          const valA = a[actualKey];
          const valB = b[actualKey];
          if (valA === valB) continue;
          const mult = dir === 'DESC' ? -1 : 1;
          if (typeof valA === 'number' && typeof valB === 'number') {
            return (valA - valB) * mult;
          }
          return String(valA ?? '').localeCompare(String(valB ?? '')) * mult;
        }
        return 0;
      });
    }

    if (limitStr) {
      const limit = Math.max(0, Number(limitStr));
      resultRows = resultRows.slice(0, limit);
    }

    const columns = selectSpecs.map((s) => s.outputName);
    return {
      columns,
      rows: resultRows,
      executionMs: Number((performance.now() - start).toFixed(2)),
    };
  } catch (err) {
    return {
      columns: [],
      rows: [],
      executionMs: Number((performance.now() - start).toFixed(2)),
      error: err instanceof Error ? err.message : 'Failed to execute SQL query.',
    };
  }
}
