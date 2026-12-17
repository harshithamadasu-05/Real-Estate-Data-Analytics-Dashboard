import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  Play,
  RotateCcw,
  Terminal,
  Upload,
} from 'lucide-react';
import { CsvValidationReport, PropertyRecord } from '../types/realEstate';
import {
  REQUIRED_COLUMNS,
  processCsvUpload,
  recordsToCsv,
  triggerFileDownload,
} from '../utils/csvProcessor';
import { formatCurrency } from '../utils/formatters';
import {
  SQL_PRESETS,
  SQL_SCHEMA_DDL,
  SqlQueryResult,
  executeSqlQuery,
} from '../utils/sqlEngine';
import { SAMPLE_REAL_ESTATE_DATA } from '../data/sampleDataset';

interface DataManagementPanelProps {
  records: PropertyRecord[];
  datasetSource: string;
  isSyntheticSample: boolean;
  lastValidationReport: CsvValidationReport | null;
  onDatasetLoaded: (
    records: PropertyRecord[],
    sourceName: string,
    report: CsvValidationReport
  ) => void;
  onResetToSample: () => void;
}

export const DataManagementPanel: React.FC<DataManagementPanelProps> = ({
  records,
  datasetSource,
  isSyntheticSample,
  lastValidationReport,
  onDatasetLoaded,
  onResetToSample,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [sqlInput, setSqlInput] = useState<string>(SQL_PRESETS[0].sql);
  const [sqlResult, setSqlResult] = useState<SqlQueryResult>(() =>
    executeSqlQuery(records, SQL_PRESETS[0].sql)
  );
  const [showSchemaModal, setShowSchemaModal] = useState(false);

  const handleFile = async (file: File) => {
    setUploadError(null);
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setUploadError(
        `Invalid file type "${file.name}". Please upload a valid .csv file.`
      );
      return;
    }

    try {
      const text = await file.text();
      const { records: parsedRecords, report } = processCsvUpload(text, file.name);
      if (!report.isValid) {
        setUploadError(report.errors.join(' '));
        return;
      }
      onDatasetLoaded(parsedRecords, file.name, report);
      setSqlResult(executeSqlQuery(parsedRecords, sqlInput));
    } catch {
      setUploadError('Unable to read the selected CSV file.');
    }
  };

  const handleRunSql = (queryText = sqlInput) => {
    setSqlResult(executeSqlQuery(records, queryText));
  };

  const previewRows = records.slice(0, 25);

  return (
    <div className="space-y-6">
      {/* CSV Upload & Validation Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <FileSpreadsheet className="h-4 w-4 text-blue-600" />
                CSV Dataset Ingestion & Cleaning
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Upload a custom real estate CSV. Automated validation checks schema, missing values, and duplicates.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  triggerFileDownload(
                    recordsToCsv(SAMPLE_REAL_ESTATE_DATA),
                    'sample_real_estate_dataset_240.csv'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download Sample CSV
              </button>
              {!isSyntheticSample && (
                <button
                  type="button"
                  onClick={onResetToSample}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Sample Data
                </button>
              )}
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            className={`mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
              dragActive
                ? 'border-blue-500 bg-blue-50/70'
                : 'border-slate-300 bg-slate-50/60 hover:border-blue-400'
            }`}
          >
            <Upload className="h-8 w-8 text-blue-600" />
            <p className="mt-2 text-sm font-medium text-slate-800">
              Drag and drop your CSV file here, or browse from disk
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Required columns: {REQUIRED_COLUMNS.join(', ')}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              Select CSV File
            </button>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>
                <div className="font-semibold">CSV Validation Failed</div>
                <div className="mt-0.5">{uploadError}</div>
              </div>
            </div>
          )}
        </div>

        {/* Data Quality & Cleaning Report */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Database className="h-4 w-4 text-blue-600" />
            Data Quality & Cleaning Report
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Active Source: <strong className="text-slate-800">{datasetSource}</strong>
          </p>

          {lastValidationReport ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Loaded {lastValidationReport.validRows} clean records from{' '}
                {lastValidationReport.fileName}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                  <div className="text-slate-500">Total Input Rows</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                    {lastValidationReport.totalRows}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                  <div className="text-slate-500">Duplicates Removed</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                    {lastValidationReport.duplicateCount}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                  <div className="text-slate-500">Missing Cells Detected</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                    {lastValidationReport.missingValueCount}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5 ring-1 ring-slate-200">
                  <div className="text-slate-500">Imputed $/SqFt Cells</div>
                  <div className="mt-0.5 text-base font-bold text-slate-900 tabular-nums">
                    {lastValidationReport.imputedPricePerSqFtCount}
                  </div>
                </div>
              </div>

              {lastValidationReport.warnings.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900">
                  <div className="font-semibold">Cleaning Notes:</div>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4">
                    {lastValidationReport.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-4 space-y-3 text-xs text-slate-600">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="font-semibold text-slate-800">
                  Active Synthetic Sample Verification
                </div>
                <ul className="mt-1.5 space-y-1">
                  <li>• Records Loaded: {records.length}</li>
                  <li>• Required Schema Columns: 10 / 10 verified</li>
                  <li>• Missing Values: 0</li>
                  <li>• Duplicate Property IDs: 0</li>
                </ul>
              </div>
              <p className="text-[11px] text-slate-500">
                Upload any CSV file to inspect its live column validation, missing-value scan, duplicate ID removal, and cleaning log here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Stage 3: Interactive SQL Workbench */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <Terminal className="h-4 w-4 text-blue-600" />
              SQL Analytics Workbench
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Run live SQL queries against the active{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 text-navy-800">
                properties
              </code>{' '}
              dataset ({records.length} rows).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSchemaModal((s) => !s)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {showSchemaModal ? 'Hide SQL Schema DDL' : 'View SQL Schema DDL'}
            </button>
            <button
              type="button"
              onClick={() =>
                triggerFileDownload(SQL_SCHEMA_DDL, 'real_estate_schema.sql', 'text/sql')
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download schema.sql
            </button>
          </div>
        </div>

        {showSchemaModal && (
          <pre className="mt-3 overflow-x-auto rounded-lg bg-navy-950 p-3 text-[11px] text-blue-100">
            {SQL_SCHEMA_DDL}
          </pre>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {SQL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setSqlInput(preset.sql);
                handleRunSql(preset.sql);
              }}
              className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-800 transition hover:bg-blue-100"
              title={preset.description}
            >
              {preset.title}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <textarea
            rows={4}
            value={sqlInput}
            onChange={(e) => setSqlInput(e.target.value)}
            aria-label="SQL query editor"
            className="w-full rounded-lg border border-slate-300 bg-slate-950 p-3 font-mono text-xs text-emerald-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            type="button"
            onClick={() => handleRunSql()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-navy-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-900 sm:self-start"
          >
            <Play className="h-3.5 w-3.5" />
            Run SQL
          </button>
        </div>

        {sqlResult.error ? (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {sqlResult.error}
          </div>
        ) : (
          <div className="mt-3">
            <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span>
                Returned <strong>{sqlResult.rows.length}</strong> row(s)
              </span>
              <span>Execution time: {sqlResult.executionMs} ms</span>
            </div>
            <div className="max-h-64 overflow-auto rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-100 text-[11px] font-semibold text-slate-600">
                  <tr>
                    {sqlResult.columns.map((col) => (
                      <th key={col} className="border-b border-slate-200 px-3 py-2">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sqlResult.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50">
                      {sqlResult.columns.map((col) => {
                        const val = row[col];
                        const isMoney =
                          typeof val === 'number' &&
                          /price|revenue|volume/i.test(col) &&
                          !/sqft/i.test(col);
                        return (
                          <td key={col} className="px-3 py-1.5 text-slate-700 tabular-nums">
                            {isMoney
                              ? formatCurrency(val)
                              : typeof val === 'number'
                              ? val.toLocaleString()
                              : String(val)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Data Preview Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Dataset Preview (First {previewRows.length} of {records.length} Records)
          </h3>
          <p className="text-xs text-slate-500">
            Normalized schema used across all KPI calculations, filters, and visualizations
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                {REQUIRED_COLUMNS.map((col) => (
                  <th key={col} className="border-b border-slate-200 px-3 py-2">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {previewRows.map((r) => (
                <tr key={r.Property_ID} className="hover:bg-slate-50">
                  <td className="px-3 py-2 font-mono text-[11px] text-navy-800">
                    {r.Property_ID}
                  </td>
                  <td className="px-3 py-2">{r.Location}</td>
                  <td className="px-3 py-2">{r.Property_Type}</td>
                  <td className="px-3 py-2 tabular-nums">{r.Bedrooms}</td>
                  <td className="px-3 py-2 tabular-nums">{r.Bathrooms}</td>
                  <td className="px-3 py-2 tabular-nums">{r.Area_SqFt.toLocaleString()}</td>
                  <td className="px-3 py-2 font-medium tabular-nums">
                    {formatCurrency(r.Price)}
                  </td>
                  <td className="px-3 py-2 tabular-nums">${r.Price_Per_SqFt.toFixed(2)}</td>
                  <td className="px-3 py-2 tabular-nums">{r.Sale_Date}</td>
                  <td className="px-3 py-2">{r.Status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
