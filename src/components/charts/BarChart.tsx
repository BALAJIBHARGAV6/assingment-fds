'use client';

import React from 'react';
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

interface BarChartProps {
  data: Array<Record<string, unknown>>;
  title: string;
  xKey: string;
  yKey: string;
  color?: string;
  colors?: string[];
  className?: string;
  height?: number;
  isDateAxis?: boolean;
}

const CHART_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#06b6d4',
  '#84cc16',
];

export function BarChart({
  data,
  title,
  xKey,
  yKey,
  color = '#3b82f6',
  colors,
  className,
  height = 300,
  isDateAxis = false,
}: BarChartProps) {
  const formatXAxis = (value: string) => {
    if (!isDateAxis) return value;
    try {
      return format(parseISO(value), 'MMM d');
    } catch {
      return value;
    }
  };

  const formatTooltipLabel = (value: string) => {
    if (!isDateAxis) return value;
    try {
      return format(parseISO(value), 'MMM d, yyyy');
    } catch {
      return value;
    }
  };

  return (
    <Card className={cn('group relative overflow-hidden border-0 bg-white shadow-lg transition-all duration-300 hover:shadow-xl', className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
      <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-emerald-100/30 to-teal-100/30 blur-3xl" />
      <CardHeader className="relative pb-2">
        <CardTitle className="text-lg font-bold text-slate-800">{title}</CardTitle>
      </CardHeader>
      <CardContent className="relative">
        <div
          style={{ height }}
          role="img"
          aria-label={`Bar chart showing ${title}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart
              data={data}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey={xKey}
                tickFormatter={formatXAxis}
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
                tickLine={{ stroke: '#e5e7eb' }}
                angle={isDateAxis && data.length > 10 ? -45 : 0}
                textAnchor={isDateAxis && data.length > 10 ? 'end' : 'middle'}
                height={isDateAxis && data.length > 10 ? 60 : 30}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
                tickLine={{ stroke: '#e5e7eb' }}
              />
              <Tooltip
                labelFormatter={formatTooltipLabel}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
                formatter={(value) => [
                  typeof value === 'number' ? value.toFixed(2) : value,
                  'Miles',
                ]}
              />
              <Bar dataKey={yKey} radius={[4, 4, 0, 0]} maxBarSize={50}>
                {data.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={colors ? colors[index % colors.length] : color}
                  />
                ))}
              </Bar>
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export { CHART_COLORS };
