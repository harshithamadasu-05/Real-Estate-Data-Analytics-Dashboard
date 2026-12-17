import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Eye } from 'lucide-react';
import { PropertyRecord, SortDirection, SortField } from '../types/realEstate';
import { formatCurrency } from '../utils/formatters';

interface PropertyTableProps {
  records: PropertyRecord[];
  sortField: SortField;
  sortDirection: SortDirection;
  onSortChange: (field: SortField) => void;
  onSelectProperty: (property: PropertyRecord) => void;
}

const STATUS_BADGE: Record<string, string> = {
  Sold: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  Active: 'bg-blue-50 text-blue-700 ring-blue-200',
};

const PAGE_SIZE = 15;

export const PropertyTable: React.FC<PropertyTableProps> = ({
  records,
  sortField,
  sortDirection,
  onSortChange,
  onSelectProperty,
}) => {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return records.slice(start, start + PAGE_SIZE);
  }, [records, safePage]);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-600" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
    );
  };

  const columns: Array<{ key: SortField; label: string; align?: 'right' | 'left' }> = [
    { key: 'Property_ID', label: 'Property ID' },
    { key: 'Location', label: 'Location' },
    { key: 'Property_Type', label: 'Type' },
    { key: 'Bedrooms', label: 'Beds / Baths', align: 'right' },
    { key: 'Area_SqFt', label: 'Area (SqFt)', align: 'right' },
    { key: 'Price', label: 'Price', align: 'right' },
    { key: 'Price_Per_SqFt', label: '$/SqFt', align: 'right' },
    { key: 'Sale_Date', label: 'Sale Date' },
    { key: 'Status', label: 'Status' },
  ];

  return (
    <div className="rounded-xl border border-slate-200/90 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Property Inventory Explorer
          </h3>
          <p className="text-xs text-slate-500">
            Click column headers to sort (including Price) or select a row for full property details
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 tabular-nums">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
          >
            Prev
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-md border border-slate-200 px-2.5 py-1 font-medium hover:bg-slate-50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="border-b border-slate-200 px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPage(1);
                      onSortChange(col.key);
                    }}
                    className={`inline-flex items-center gap-1 hover:text-slate-900 ${
                      col.align === 'right' ? 'ml-auto flex-row-reverse' : ''
                    }`}
                  >
                    <span>{col.label}</span>
                    {renderSortIcon(col.key)}
                  </button>
                </th>
              ))}
              <th className="border-b border-slate-200 px-4 py-2.5 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={10} className="px-4 py-10 text-center text-slate-500">
                  No property records match the active filters.
                </td>
              </tr>
            ) : (
              paginated.map((row) => (
                <tr
                  key={row.Property_ID}
                  onClick={() => onSelectProperty(row)}
                  className="cursor-pointer transition hover:bg-blue-50/50"
                >
                  <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-navy-800">
                    {row.Property_ID}
                  </td>
                  <td className="px-4 py-2.5 font-medium text-slate-800">{row.Location}</td>
                  <td className="px-4 py-2.5 text-slate-600">{row.Property_Type}</td>
                  <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                    {row.Bedrooms} bd / {row.Bathrooms} ba
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                    {row.Area_SqFt.toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(row.Price)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-700 tabular-nums">
                    ${row.Price_Per_SqFt.toFixed(2)}
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 tabular-nums">{row.Sale_Date}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                        STATUS_BADGE[row.Status] ?? 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {row.Status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProperty(row);
                      }}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-blue-600 hover:bg-blue-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
