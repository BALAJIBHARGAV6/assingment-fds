'use client';

import React, { useMemo } from 'react';
import { LineChart } from '@/components/charts/LineChart';
import { BarChart } from '@/components/charts/BarChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Award, TrendingUp, Target } from 'lucide-react';
import type { RunRecord, PersonMetrics } from '@/types';
import {
  getPersonalProgressData,
  formatNumber,
  getDailyActivity,
} from '@/lib/calculations';

interface PersonalChartsProps {
  data: RunRecord[];
  person: string;
  metrics: PersonMetrics;
  groupAverage: number;
}

export function PersonalCharts({
  data,
  person,
  metrics,
  groupAverage,
}: PersonalChartsProps) {
  const personalData = useMemo(
    () => data.filter((record) => record.person === person),
    [data, person]
  );

  const progressData = useMemo(
    () => getPersonalProgressData(data, person),
    [data, person]
  );

  const dailyActivity = useMemo(
    () => getDailyActivity(personalData),
    [personalData]
  );

  if (personalData.length === 0) {
    return (
      <Card>
        <CardContent className="flex h-64 items-center justify-center">
          <p className="text-gray-500">No data available for {person}</p>
        </CardContent>
      </Card>
    );
  }

  const isAboveAverage = metrics.averagePerRun > groupAverage;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{person}&apos;s Performance</CardTitle>
            <div className="flex gap-2">
              <Badge variant={isAboveAverage ? 'default' : 'secondary'}>
                {isAboveAverage ? 'Above' : 'Below'} Average
              </Badge>
              <Badge variant="outline">Rank #{metrics.rank}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg bg-blue-50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
                <Target className="h-5 w-5 text-blue-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Consistency Score</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(metrics.consistencyScore)}
                </p>
                <p className="text-xs text-gray-400">runs/week</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-green-50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
                <Award className="h-5 w-5 text-green-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Personal Best</p>
                <p className="text-xl font-bold text-gray-900">
                  {formatNumber(metrics.maxRun)} mi
                </p>
                <p className="text-xs text-gray-400">single run</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg bg-purple-50 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
                <TrendingUp className="h-5 w-5 text-purple-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm text-gray-500">vs Group Average</p>
                <p
                  className={`text-xl font-bold ${
                    metrics.comparisonToAverage >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {metrics.comparisonToAverage >= 0 ? '+' : ''}
                  {formatNumber(metrics.comparisonToAverage)}%
                </p>
                <p className="text-xs text-gray-400">per run</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <LineChart
          data={progressData}
          title="Cumulative Progress"
          xKey="date"
          lines={[
            { key: 'cumulativeMiles', color: '#8b5cf6', name: 'Total Miles' },
          ]}
          height={300}
        />

        <BarChart
          data={dailyActivity}
          title="Daily Running Activity"
          xKey="date"
          yKey="miles"
          color="#8b5cf6"
          height={300}
          isDateAxis
        />
      </div>
    </div>
  );
}
