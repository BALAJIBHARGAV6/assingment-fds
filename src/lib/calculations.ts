import { format, differenceInDays, eachDayOfInterval } from 'date-fns';
import type {
  RunRecord,
  OverallMetrics,
  PersonMetrics,
  ChartDataPoint,
  RunnerDistribution,
  DailyActivity,
  TrendData,
} from '@/types';

export function calculateOverallMetrics(data: RunRecord[]): OverallMetrics {
  if (data.length === 0) {
    return {
      totalMiles: 0,
      averageMilesPerRun: 0,
      averageMilesPerPerson: 0,
      minRun: 0,
      maxRun: 0,
      totalRuns: 0,
      uniqueRunners: 0,
      dateRange: { start: null, end: null },
    };
  }

  const totalMiles = data.reduce((sum, record) => sum + record.miles, 0);
  const uniqueRunners = new Set(data.map((record) => record.person)).size;
  const milesArray = data.map((record) => record.miles);
  const dates = data.map((record) => record.date);

  return {
    totalMiles: roundToTwo(totalMiles),
    averageMilesPerRun: roundToTwo(totalMiles / data.length),
    averageMilesPerPerson: roundToTwo(totalMiles / uniqueRunners),
    minRun: roundToTwo(Math.min(...milesArray)),
    maxRun: roundToTwo(Math.max(...milesArray)),
    totalRuns: data.length,
    uniqueRunners,
    dateRange: {
      start: new Date(Math.min(...dates.map((d) => d.getTime()))),
      end: new Date(Math.max(...dates.map((d) => d.getTime()))),
    },
  };
}

export function calculatePersonMetrics(
  data: RunRecord[],
  person: string,
  allData: RunRecord[]
): PersonMetrics {
  const personData = data.filter((record) => record.person === person);

  if (personData.length === 0) {
    return {
      person,
      totalMiles: 0,
      averagePerRun: 0,
      minRun: 0,
      maxRun: 0,
      runCount: 0,
      consistencyScore: 0,
      rank: 0,
      percentageOfTotal: 0,
      comparisonToAverage: 0,
    };
  }

  const totalMiles = personData.reduce((sum, record) => sum + record.miles, 0);
  const milesArray = personData.map((record) => record.miles);

  const dates = personData.map((record) => record.date);
  const minDate = new Date(Math.min(...dates.map((d) => d.getTime())));
  const maxDate = new Date(Math.max(...dates.map((d) => d.getTime())));
  const daySpan = Math.max(1, differenceInDays(maxDate, minDate) + 1);
  const weeks = Math.max(1, daySpan / 7);
  const consistencyScore = roundToTwo(personData.length / weeks);

  const overallTotal = allData.reduce((sum, record) => sum + record.miles, 0);
  const percentageOfTotal = overallTotal > 0 ? roundToTwo((totalMiles / overallTotal) * 100) : 0;

  const runnerTotals = new Map<string, number>();
  allData.forEach((record) => {
    const current = runnerTotals.get(record.person) || 0;
    runnerTotals.set(record.person, current + record.miles);
  });

  const sortedRunners = Array.from(runnerTotals.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);
  const rank = sortedRunners.indexOf(person) + 1;

  const overallAverage = allData.length > 0
    ? allData.reduce((sum, record) => sum + record.miles, 0) / allData.length
    : 0;
  const personalAverage = totalMiles / personData.length;
  const comparisonToAverage = overallAverage > 0
    ? roundToTwo(((personalAverage - overallAverage) / overallAverage) * 100)
    : 0;

  return {
    person,
    totalMiles: roundToTwo(totalMiles),
    averagePerRun: roundToTwo(totalMiles / personData.length),
    minRun: roundToTwo(Math.min(...milesArray)),
    maxRun: roundToTwo(Math.max(...milesArray)),
    runCount: personData.length,
    consistencyScore,
    rank,
    percentageOfTotal,
    comparisonToAverage,
  };
}

export function getUniqueRunners(data: RunRecord[]): string[] {
  const runners = new Set(data.map((record) => record.person));
  return Array.from(runners).sort();
}

export function getCumulativeData(data: RunRecord[]): ChartDataPoint[] {
  if (data.length === 0) return [];

  const sortedData = [...data].sort((a, b) => a.date.getTime() - b.date.getTime());
  const dailyTotals = new Map<string, number>();

  sortedData.forEach((record) => {
    const dateKey = format(record.date, 'yyyy-MM-dd');
    const current = dailyTotals.get(dateKey) || 0;
    dailyTotals.set(dateKey, current + record.miles);
  });

  const dates = Array.from(dailyTotals.keys()).sort();
  let cumulative = 0;

  return dates.map((date) => {
    const miles = dailyTotals.get(date) || 0;
    cumulative += miles;
    return {
      date,
      miles: roundToTwo(miles),
      cumulativeMiles: roundToTwo(cumulative),
    };
  });
}

export function getDailyActivity(data: RunRecord[]): DailyActivity[] {
  if (data.length === 0) return [];

  const dailyData = new Map<string, { miles: number; runs: number }>();

  data.forEach((record) => {
    const dateKey = format(record.date, 'yyyy-MM-dd');
    const current = dailyData.get(dateKey) || { miles: 0, runs: 0 };
    dailyData.set(dateKey, {
      miles: current.miles + record.miles,
      runs: current.runs + 1,
    });
  });

  return Array.from(dailyData.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, { miles, runs }]) => ({
      date,
      miles: roundToTwo(miles),
      runs,
    }));
}

export function getRunnerDistribution(data: RunRecord[]): RunnerDistribution[] {
  if (data.length === 0) return [];

  const runnerData = new Map<string, { miles: number; runs: number }>();

  data.forEach((record) => {
    const current = runnerData.get(record.person) || { miles: 0, runs: 0 };
    runnerData.set(record.person, {
      miles: current.miles + record.miles,
      runs: current.runs + 1,
    });
  });

  const totalMiles = data.reduce((sum, record) => sum + record.miles, 0);

  return Array.from(runnerData.entries())
    .map(([name, { miles, runs }]) => ({
      name,
      miles: roundToTwo(miles),
      percentage: roundToTwo((miles / totalMiles) * 100),
      runs,
    }))
    .sort((a, b) => b.miles - a.miles);
}

export function getTrendData(data: RunRecord[]): TrendData[] {
  if (data.length === 0) return [];

  const sortedData = [...data].sort((a, b) => a.date.getTime() - b.date.getTime());
  const minDate = sortedData[0].date;
  const maxDate = sortedData[sortedData.length - 1].date;

  const allDays = eachDayOfInterval({ start: minDate, end: maxDate });
  const dailyMiles = new Map<string, number>();

  sortedData.forEach((record) => {
    const dateKey = format(record.date, 'yyyy-MM-dd');
    const current = dailyMiles.get(dateKey) || 0;
    dailyMiles.set(dateKey, current + record.miles);
  });

  const trendData: TrendData[] = allDays.map((day) => {
    const dateKey = format(day, 'yyyy-MM-dd');
    return {
      date: dateKey,
      miles: roundToTwo(dailyMiles.get(dateKey) || 0),
      movingAverage7Day: null,
      movingAverage30Day: null,
    };
  });

  for (let i = 0; i < trendData.length; i++) {
    if (i >= 6) {
      const sum7 = trendData.slice(i - 6, i + 1).reduce((acc, d) => acc + d.miles, 0);
      trendData[i].movingAverage7Day = roundToTwo(sum7 / 7);
    }

    if (i >= 29) {
      const sum30 = trendData.slice(i - 29, i + 1).reduce((acc, d) => acc + d.miles, 0);
      trendData[i].movingAverage30Day = roundToTwo(sum30 / 30);
    }
  }

  return trendData;
}

export function getPersonalProgressData(
  data: RunRecord[],
  person: string
): ChartDataPoint[] {
  const personData = data.filter((record) => record.person === person);
  return getCumulativeData(personData);
}

export function roundToTwo(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function formatDate(date: Date | null): string {
  if (!date) return 'N/A';
  return format(date, 'MMM d, yyyy');
}
