'use client';

import React from 'react';
import { Activity, Users, TrendingUp, Calendar, Award, Target } from 'lucide-react';
import { StatCard } from '@/components/charts/StatCard';
import type { OverallMetrics, PersonMetrics } from '@/types';
import { formatNumber, formatDate } from '@/lib/calculations';

interface MetricsPanelProps {
  overallMetrics: OverallMetrics;
  personalMetrics?: PersonMetrics;
  showPersonal?: boolean;
}

export function MetricsPanel({
  overallMetrics,
  personalMetrics,
  showPersonal = false,
}: MetricsPanelProps) {
  if (showPersonal && personalMetrics) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Miles"
          value={formatNumber(personalMetrics.totalMiles)}
          subtitle={`${personalMetrics.percentageOfTotal}% of group total`}
          icon={Activity}
        />
        <StatCard
          title="Average Per Run"
          value={formatNumber(personalMetrics.averagePerRun)}
          subtitle="miles"
          icon={TrendingUp}
          trend={
            personalMetrics.comparisonToAverage !== 0
              ? {
                  value: Math.abs(personalMetrics.comparisonToAverage),
                  isPositive: personalMetrics.comparisonToAverage > 0,
                }
              : undefined
          }
        />
        <StatCard
          title="Total Runs"
          value={personalMetrics.runCount}
          subtitle={`Rank #${personalMetrics.rank}`}
          icon={Target}
        />
        <StatCard
          title="Best Run"
          value={formatNumber(personalMetrics.maxRun)}
          subtitle={`Min: ${formatNumber(personalMetrics.minRun)} mi`}
          icon={Award}
        />
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Miles"
        value={formatNumber(overallMetrics.totalMiles)}
        subtitle={`${overallMetrics.totalRuns} total runs`}
        icon={Activity}
      />
      <StatCard
        title="Average Per Run"
        value={formatNumber(overallMetrics.averageMilesPerRun)}
        subtitle="miles"
        icon={TrendingUp}
      />
      <StatCard
        title="Unique Runners"
        value={overallMetrics.uniqueRunners}
        subtitle={`Avg ${formatNumber(overallMetrics.averageMilesPerPerson)} mi/person`}
        icon={Users}
      />
      <StatCard
        title="Date Range"
        value={
          overallMetrics.dateRange.start
            ? `${formatDate(overallMetrics.dateRange.start)}`
            : 'N/A'
        }
        subtitle={
          overallMetrics.dateRange.end
            ? `to ${formatDate(overallMetrics.dateRange.end)}`
            : ''
        }
        icon={Calendar}
      />
    </div>
  );
}
