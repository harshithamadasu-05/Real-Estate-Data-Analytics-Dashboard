import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  LocationMetric,
  MonthlySalesPoint,
  PriceHistogramBin,
  PropertyTypeMetric,
  ScatterPoint,
} from '../types/realEstate';
import { formatCurrency, formatCurrencyCompact } from '../utils/formatters';

const PALETTE = ['#1e40af', '#2563eb', '#0284c7', '#0d9488', '#4f46e5', '#64748b'];

interface ChartCardProps {
  title: string;
  subtitle: string;
  empty: boolean;
  children: React.ReactNode;
  heightClass?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  empty,
  children,
  heightClass = 'h-72',
}) => (
  <div className="flex flex-col rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm">
    <div className="mb-3">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="text-xs text-slate-500">{subtitle}</p>
    </div>
    {empty ? (
      <div
        className={`flex ${heightClass} items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500`}
      >
        No data matches the current filters.
      </div>
    ) : (
      <div className={`w-full ${heightClass}`}>{children}</div>
    )}
  </div>
);

export const MonthlySalesChart: React.FC<{ data: MonthlySalesPoint[] }> = ({ data }) => (
  <ChartCard
    title="1. Property Sales by Month"
    subtitle="Monthly closed unit sales & total listing activity"
    empty={data.length === 0}
  >
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string) => {
            if (name === 'Closed Revenue') return [formatCurrency(value), name];
            return [value, name];
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Line
          type="monotone"
          dataKey="salesCount"
          name="Sold Units"
          stroke="#1d4ed8"
          strokeWidth={2.5}
          dot={{ r: 3.5, fill: '#1d4ed8' }}
          activeDot={{ r: 5 }}
        />
        <Line
          type="monotone"
          dataKey="totalListings"
          name="Total Listings"
          stroke="#0ea5e9"
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={{ r: 2.5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const LocationPriceChart: React.FC<{ data: LocationMetric[] }> = ({ data }) => (
  <ChartCard
    title="2. Average Property Price by Location"
    subtitle="Mean vs median valuation across cities"
    empty={data.length === 0}
  >
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="location"
          tick={{ fontSize: 10, fill: '#475569' }}
          interval={0}
          angle={-15}
          textAnchor="end"
          height={42}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#64748b' }}
          tickFormatter={(v) => formatCurrencyCompact(v)}
        />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string) => [formatCurrency(value), name]}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="avgPrice" name="Average Price" fill="#1e40af" radius={[4, 4, 0, 0]} />
        <Bar
          dataKey="medianPrice"
          name="Median Price"
          fill="#38bdf8"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const PropertyTypePieChart: React.FC<{ data: PropertyTypeMetric[] }> = ({ data }) => (
  <ChartCard
    title="3. Property Type Distribution"
    subtitle="Portfolio composition by property category"
    empty={data.length === 0}
  >
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="propertyType"
          cx="50%"
          cy="48%"
          innerRadius={52}
          outerRadius={86}
          paddingAngle={2}
          label={({ propertyType, sharePct }) =>
            `${propertyType} (${sharePct.toFixed(0)}%)`
          }
          labelLine={{ stroke: '#94a3b8', strokeWidth: 1 }}
        >
          {data.map((entry, idx) => (
            <Cell key={entry.propertyType} fill={PALETTE[idx % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string, item) => [
            `${value} properties (${item?.payload?.sharePct?.toFixed(1) ?? 0}%)`,
            name,
          ]}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
      </PieChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const PriceHistogramChart: React.FC<{ data: PriceHistogramBin[] }> = ({ data }) => (
  <ChartCard
    title="4. Price Distribution (Histogram)"
    subtitle="Frequency of properties across valuation brackets"
    empty={data.length === 0}
  >
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="rangeLabel"
          tick={{ fontSize: 10, fill: '#475569' }}
          interval={0}
          angle={-20}
          textAnchor="end"
          height={48}
        />
        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
          }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar
          dataKey="count"
          name="All Properties"
          fill="#2563eb"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="soldCount"
          name="Sold Properties"
          fill="#0d9488"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const PropertyTypeSalesChart: React.FC<{ data: PropertyTypeMetric[] }> = ({
  data,
}) => (
  <ChartCard
    title="5. Sales Performance by Property Type"
    subtitle="Closed revenue & sold unit volume by property category"
    empty={data.length === 0}
  >
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="propertyType" tick={{ fontSize: 11, fill: '#475569' }} />
        <YAxis
          yAxisId="left"
          tick={{ fontSize: 11, fill: '#64748b' }}
          tickFormatter={(v) => formatCurrencyCompact(v)}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 11, fill: '#64748b' }}
          allowDecimals={false}
        />
        <Tooltip
          contentStyle={{
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            fontSize: '12px',
          }}
          formatter={(value: number, name: string) =>
            name === 'Closed Revenue' ? [formatCurrency(value), name] : [value, name]
          }
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar
          yAxisId="left"
          dataKey="revenue"
          name="Closed Revenue"
          fill="#0f213d"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          yAxisId="right"
          dataKey="salesCount"
          name="Sold Units"
          fill="#3b82f6"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  </ChartCard>
);

export const PriceVsAreaScatterChart: React.FC<{ data: ScatterPoint[] }> = ({ data }) => {
  const types = Array.from(new Set(data.map((d) => d.propertyType)));

  return (
    <ChartCard
      title="6. Property Price vs Area (Sq Ft)"
      subtitle="Correlation between square footage and valuation by type"
      empty={data.length === 0}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis
            type="number"
            dataKey="area"
            name="Area"
            unit=" sq ft"
            tick={{ fontSize: 11, fill: '#64748b' }}
          />
          <YAxis
            type="number"
            dataKey="price"
            name="Price"
            tick={{ fontSize: 11, fill: '#64748b' }}
            tickFormatter={(v) => formatCurrencyCompact(v)}
          />
          <ZAxis range={[40, 40]} />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const point = payload[0].payload as ScatterPoint;
              return (
                <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                  <div className="font-semibold text-slate-900">
                    {point.id} · {point.propertyType}
                  </div>
                  <div className="text-slate-500">{point.location}</div>
                  <div className="mt-1 space-y-0.5 tabular-nums">
                    <div>
                      Price: <strong>{formatCurrency(point.price)}</strong>
                    </div>
                    <div>
                      Area: <strong>{point.area.toLocaleString()} sq ft</strong>
                    </div>
                    <div>
                      Unit Value: <strong>${point.pricePerSqFt.toFixed(2)}/sq ft</strong>
                    </div>
                  </div>
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          {types.map((t, idx) => (
            <Scatter
              key={t}
              name={t}
              data={data.filter((d) => d.propertyType === t)}
              fill={PALETTE[idx % PALETTE.length]}
              fillOpacity={0.78}
            />
          ))}
        </ScatterChart>
      </ResponsiveContainer>
    </ChartCard>
  );
};
