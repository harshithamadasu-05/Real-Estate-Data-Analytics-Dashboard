# PropPulse BI — Real Estate Data Analytics Dashboard

![Deploy to GitHub Pages](https://github.com/harshithamadasu-05/Real-Estate-Data-Analytics-Dashboard/actions/workflows/deploy.yml/badge.svg)
![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-Vitest-6E9F18?logo=vitest&logoColor=white)

PropPulse BI is an interactive, Power BI-inspired real estate analytics dashboard. It combines dynamic KPIs, market filters, data visualizations, CSV data management, an in-browser SQL workbench, property drill-downs, and automated business insights.

**Live application:** https://harshithamadasu-05.github.io/Real-Estate-Data-Analytics-Dashboard/

**GitHub repository:** https://github.com/harshithamadasu-05/Real-Estate-Data-Analytics-Dashboard

> The bundled 240-record dataset is deterministically generated synthetic data for demonstration purposes. It is not based on real MLS or transaction records.

## Screenshots

### Executive market overview

![Executive market overview](docs/overview.png)

### Data management and SQL workbench

![Data management and SQL workbench](docs/data-management.png)

### Automated insights

![Automated insights](docs/insights.png)

## Features

### Executive analytics

- Six dynamic KPI cards for portfolio count, valuation, sales, average and median price, price per square foot, and closed revenue.
- Six interactive Recharts visualizations covering monthly sales, location pricing, property types, price distribution, sales performance, and price versus area.
- Location, property type, price range, bedroom, status, date, and keyword filters.
- Searchable, sortable, paginated property inventory.
- Property detail drill-down with location benchmarks.
- CSV and Markdown report exports.

### Data management

- Drag-and-drop or file-picker CSV upload.
- Schema validation for all required property fields.
- Missing-value diagnostics and duplicate `Property_ID` detection.
- Automatic removal of duplicate records.
- Missing `Price_Per_SqFt` calculation from price and area.
- Currency and date normalization.
- Reset from custom data back to the synthetic sample.

### SQL and insights

- In-browser SQL workbench supporting common `SELECT`, `WHERE`, `GROUP BY`, `ORDER BY`, `LIMIT`, and aggregate operations.
- PostgreSQL/SQLite-ready warehouse schema and analytical query examples.
- Automated location, property type, sales seasonality, valuation, and pricing insights.
- Filter and navigation preferences persisted in `localStorage`.

## Architecture

```mermaid
flowchart LR
    U[Browser User] --> APP[React Application]
    APP --> FP[Filter and Navigation State]
    FP --> ANALYTICS[Analytics Engine]
    ANALYTICS --> KPIs[KPI Calculations]
    ANALYTICS --> CHARTS[Chart Data]
    ANALYTICS --> INSIGHTS[Business Insights]
    APP --> CSV[CSV Processor]
    CSV --> VALIDATION[Validation and Cleaning]
    VALIDATION --> DATA[(In-Memory Property Dataset)]
    DATA --> ANALYTICS
    DATA --> SQL[In-Browser SQL Engine]
    SQL --> RESULT[Query Results]
    APP --> EXPORT[CSV and Markdown Exports]
    APP --> LS[(localStorage)]
```

### Runtime flow

1. The application starts with the bundled synthetic dataset.
2. Global filters and page state are stored in React state and synchronized with `localStorage`.
3. The analytics utility derives filtered records, KPIs, chart series, location metrics, and insights.
4. CSV uploads pass through schema validation and cleaning before replacing the active in-memory dataset.
5. The SQL engine executes supported queries against the active `properties` table.
6. Filtered data can be exported as CSV or as a Markdown executive report.

## Technology Stack

| Area | Technology |
| --- | --- |
| UI | React 18, TypeScript 5 |
| Build tooling | Vite 6 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| Data processing | Custom TypeScript CSV, validation, analytics, and SQL engines |
| Testing | Vitest |
| Deployment | GitHub Actions and GitHub Pages |

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- Git

### Local setup

```bash
git clone https://github.com/harshithamadasu-05/Real-Estate-Data-Analytics-Dashboard.git
cd Real-Estate-Data-Analytics-Dashboard
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173/`.

### Available scripts

```bash
npm run dev        # Start the development server
npm run build      # Type-check and build the production bundle
npm run preview    # Preview the production bundle locally
npm test           # Run the Vitest suite once
npm run test:watch # Run Vitest in watch mode
```

### Custom CSV format

The CSV importer requires these columns:

```text
Property_ID
Location
Property_Type
Bedrooms
Bathrooms
Area_SqFt
Price
Price_Per_SqFt
Sale_Date
Status
```

Recommended data formats:

- `Sale_Date`: `YYYY-MM-DD`
- `Status`: `Sold`, `Pending`, or `Active`
- Currency values may include `$` and thousands separators.

## Deployment

The repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). Every push to `main`:

1. Checks out the repository.
2. Installs dependencies with `npm ci`.
3. Builds the application with `npm run build`.
4. Uploads `dist` as a GitHub Pages artifact.
5. Deploys the artifact through GitHub Pages.

Vite is configured with the repository base path `/Real-Estate-Data-Analytics-Dashboard/`.

### Enable GitHub Pages

1. Open the repository **Settings** page.
2. Select **Pages** under **Code and automation**.
3. Set **Source** to **GitHub Actions**.
4. Push to `main` or manually run **Deploy to GitHub Pages** from the Actions tab.

The deployed site is available at:

https://harshithamadasu-05.github.io/Real-Estate-Data-Analytics-Dashboard/

## Project Structure

```text
├── .github/workflows/deploy.yml
├── docs/
│   ├── overview.png
│   ├── data-management.png
│   └── insights.png
├── sql/
│   ├── schema.sql
│   └── analytics_queries.sql
├── src/
│   ├── components/
│   │   ├── ChartsSuite.tsx
│   │   ├── DataManagementPanel.tsx
│   │   ├── FilterBar.tsx
│   │   ├── InsightsPanel.tsx
│   │   ├── KpiGrid.tsx
│   │   ├── PropertyDetailModal.tsx
│   │   ├── PropertyTable.tsx
│   │   └── Sidebar.tsx
│   ├── data/
│   │   └── sampleDataset.ts
│   ├── types/
│   │   └── realEstate.ts
│   ├── utils/
│   │   ├── analytics.ts
│   │   ├── csvProcessor.ts
│   │   ├── formatters.ts
│   │   └── sqlEngine.ts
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

## Testing

The test suite covers analytics calculations, CSV parsing and cleaning, and SQL query behavior.

```bash
npm test
```
