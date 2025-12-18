'use client';

import React, { useMemo } from 'react';
import { LineChart } from '@/components/charts/LineChart';
import { BarChart, CHART_COLORS } from '@/components/charts/BarChart';
import type { RunRecord } from '@/types';
import {
  getCumulativeData,
  getDailyActivity,
  getRunnerDistribution,
  getTrendData,
} from '@/lib/calculations';

interface OverallChartsProps {
  data: RunRecord[];
}

export function OverallCharts({ data }: OverallChartsProps) {
  const cumulativeData = useMemo(() => getCumulativeData(data), [data]);
  const dailyActivity = useMemo(() => getDailyActivity(data), [data]);
  const runnerDistribution = useMemo(() => getRunnerDistribution(data), [data]);
  const trendData = useMemo(() => getTrendData(data), [data]);

  if (data.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <LineChart
          data={cumulativeData}
          title="Cumulative Miles Over Time"
          xKey="date"
          lines={[
            { key: 'cumulativeMiles', color: '#3b82f6', name: 'Total Miles' },
          ]}
          height={320}
        />

        <BarChart
          data={dailyActivity}
          title="Daily Activity"
          xKey="date"
          yKey="miles"
          color="#10b981"
          height={320}
          isDateAxis
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <BarChart
          data={runnerDistribution}
          title="Miles by Runner"
          xKey="name"
          yKey="miles"
          colors={CHART_COLORS}
          height={320}
        />

        <LineChart
          data={trendData}
          title="Trend Analysis (Moving Averages)"
          xKey="date"
          lines={[
            { key: 'miles', color: '#e5e7eb', name: 'Daily Miles' },
            { key: 'movingAverage7Day', color: '#3b82f6', name: '7-Day Avg' },
            {
              key: 'movingAverage30Day',
              color: '#10b981',
              name: '30-Day Avg',
              strokeDasharray: '5 5',
            },
          ]}
          height={320}
        />
      </div>
    </div>
  );
}
