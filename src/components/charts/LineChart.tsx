'use client';

import React from 'react';
import {
  LineChart as RechartsLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

interface LineChartProps {
  data: Array<{ [key: string]: string | number | null | undefined }>;
  title: string;
  xKey: string;
  lines: Array<{
    key: string;
    color: string;
    name: string;
    strokeDasharray?: string;
  }>;
  className?: string;
  height?: number;
}

export function LineChart({
  data,
  title,
  xKey,
  lines,
  className,
  height = 300,
}: LineChartProps) {
  const formatXAxis = (value: string) => {
    try {
      return format(parseISO(value), 'MMM d');
    } catch {
      return value;
    }
  };

  const formatTooltipLabel = (value: string) => {
    try {
      return format(parseISO(value), 'MMM d, yyyy');
    } catch {
      return value;
    }
  };

  return (
    <Card className={cn('group relative overflow-hidden border-0 bg-white shadow-lg transition-all duration-300 hover:shadow-xl', className)}>
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 to-white" />
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br from-indigo-100/30 to-purple-100/30 blur-3xl" />
      <CardHeader className="relative pb-2">
        <CardTitle className="text-lg font-bold text-slate-800">{title}</CardTitle>
      </CardHeader>
      <CardContent className="relative">
        <div
          style={{ height }}
          role="img"
          aria-label={`Line chart showing ${title}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <RechartsLineChart
              data={data}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey={xKey}
                tickFormatter={formatXAxis}
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
                tickLine={{ stroke: '#e5e7eb' }}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                stroke="#9ca3af"
                tickLine={{ stroke: '#e5e7eb' }}
                tickFormatter={(value) => `${value}`}
              />
              <Tooltip
                labelFormatter={formatTooltipLabel}
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '6px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                }}
                formatter={(value) => [typeof value === 'number' ? value.toFixed(2) : value, '']}
              />
              <Legend />
              {lines.map((line) => (
                <Line
                  key={line.key}
                  type="monotone"
                  dataKey={line.key}
                  stroke={line.color}
                  strokeWidth={2}
                  strokeDasharray={line.strokeDasharray}
                  name={line.name}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2 }}
                  connectNulls
                />
              ))}
            </RechartsLineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
