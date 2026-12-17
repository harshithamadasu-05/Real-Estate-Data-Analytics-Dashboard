# PropPulse BI — Real Estate Data Analytics Dashboard

An interactive, Power BI-inspired **Real Estate Data Analytics Dashboard** built with **React, TypeScript, Tailwind CSS, Recharts, and Lucide React**. Designed as a production-grade data analyst portfolio project featuring dynamic KPIs, multi-dimensional market filtering, automated CSV validation & cleaning, an in-browser SQL analytics workbench, and automated business insights.

---

## Key Features

### 1. Dynamic Executive KPIs
All KPIs recalculate instantaneously from the active dataset and filter selection:
- **Total Properties** & total portfolio valuation
- **Total Sales** & closed conversion rate
- **Average Property Price**
- **Median Property Price**
- **Average Price per Square Foot**
- **Total Revenue** (closed sales volume)

### 2. Six Interactive Recharts Visualizations
1. **Property Sales by Month** (Line Chart — Sold Units vs. Total Listings)
2. **Average Property Price by Location** (Bar Chart — Mean vs. Median Valuation)
3. **Property Type Distribution** (Donut/Pie Chart with % shares)
4. **Price Distribution** (Histogram across dynamic price brackets)
5. **Sales Performance by Property Type** (Dual-axis Bar Chart — Revenue & Sold Units)
6. **Property Price vs. Area** (Color-coded Scatter Plot by Property Type)

### 3. Multi-Page BI Navigation & Global Slicers
- **Pages:** `Overview`, `Property Analysis`, `Location Analysis`, `Sales Trends`, `Data Management`, and `Insights & Recommendations`.
- **Filters:** Location (multi-select), Property Type (multi-select), Price Range (min/max), Bedrooms (`All`, `1`–`4`, `5+`), Status (`Sold`, `Pending`, `Active`), Date Range, keyword search, and a one-click **Reset Filters** button.
- **Persistence:** Active page, filters, and table sort preferences persist in `localStorage`.

### 4. CSV Upload, Validation & Data Cleaning
- Upload custom `.csv` datasets with drag-and-drop or file picker.
- **Schema Validation:** Verifies all 10 required columns (`Property_ID`, `Location`, `Property_Type`, `Bedrooms`, `Bathrooms`, `Area_SqFt`, `Price`, `Price_Per_SqFt`, `Sale_Date`, `Status`).
- **Automated Data Quality Diagnostics:** Reports missing cells per column, detects and removes duplicate `Property_ID` rows, imputes missing `Price_Per_SqFt` values from `Price / Area_SqFt`, normalizes currency/date formats, and surfaces clear error/warning logs.
- **Exports:** Download filtered data as `.csv` or export an executive Markdown BI report (`.md`).

### 5. SQL Integration & Workbench
- **In-Browser SQL Workbench:** Execute live `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `LIMIT`, and aggregate (`COUNT`, `AVG`, `SUM`, `MIN`, `MAX`) queries directly against the active `properties` table.
- **Warehouse SQL Scripts:** Production-ready PostgreSQL/SQLite DDL and analytical queries in [`sql/schema.sql`](sql/schema.sql) and [`sql/analytics_queries.sql`](sql/analytics_queries.sql).

### 6. Synthetic Sample Dataset Disclaimer
The bundled 240-record dataset (`SYN-1001` through `SYN-1240`) is **deterministically generated synthetic sample data** for demonstration and testing purposes only. It does not represent real-world MLS transactions.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript 5, Vite 6 |
| Styling | Tailwind CSS 3 |
| Visualizations | Recharts |
| Icons | Lucide React |
| SQL & Data Engine | Custom TypeScript CSV, Analytics & SQL Engine |
| Testing | Vitest |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run automated test suite
npm test

# 4. Build for production
npm run build
```

---

## Project Structure

```text
├── sql/
│   ├── schema.sql                # PostgreSQL/SQLite table DDL & indexes
│   └── analytics_queries.sql     # Executive SQL analytics queries
├── src/
│   ├── components/
│   │   ├── ChartsSuite.tsx       # All 6 interactive Recharts visualizations
│   │   ├── DataManagementPanel.tsx # CSV ingestion, cleaning report & SQL Workbench
│   │   ├── FilterBar.tsx         # Global interactive market slicers
│   │   ├── InsightsPanel.tsx     # Business-language insights & recommendations
│   │   ├── KpiGrid.tsx           # Dynamic 6-card KPI summary
│   │   ├── PropertyDetailModal.tsx # Property drill-down & city benchmark modal
│   │   ├── PropertyTable.tsx     # Searchable, sortable, paginated inventory table
│   │   └── Sidebar.tsx           # Responsive 6-page navigation sidebar
│   ├── data/
│   │   └── sampleDataset.ts      # Deterministic 240-record synthetic dataset
│   ├── types/
│   │   └── realEstate.ts         # Core TypeScript domain models
│   ├── utils/
│   │   ├── analytics.ts          # Filtering, KPIs, aggregations & insights engine
│   │   ├── csvProcessor.ts       # RFC-4180 CSV parser, validator & exporter
│   │   ├── formatters.ts         # Currency, compact number & date formatters
│   │   └── sqlEngine.ts          # In-browser SQL query executor & presets
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/
│   ├── analytics.test.ts
│   ├── csvProcessor.test.ts
│   └── sqlEngine.test.ts
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```
