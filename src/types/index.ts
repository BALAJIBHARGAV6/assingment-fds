export interface RunRecord {
  date: Date;
  person: string;
  miles: number;
  originalRow: number;
}

export interface RawCSVRow {
  date?: string;
  person?: string;
  'miles run'?: string;
  [key: string]: string | undefined;
}

export interface ParseError {
  row: number;
  field: string;
  message: string;
  value?: string;
}

export interface ParseResult {
  data: RunRecord[];
  errors: ParseError[];
  totalRows: number;
  validRows: number;
}

export interface OverallMetrics {
  totalMiles: number;
  averageMilesPerRun: number;
  averageMilesPerPerson: number;
  minRun: number;
  maxRun: number;
  totalRuns: number;
  uniqueRunners: number;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
}

export interface PersonMetrics {
  person: string;
  totalMiles: number;
  averagePerRun: number;
  minRun: number;
  maxRun: number;
  runCount: number;
  consistencyScore: number;
  rank: number;
  percentageOfTotal: number;
  comparisonToAverage: number;
}

export interface ChartDataPoint {
  date: string;
  miles: number;
  cumulativeMiles?: number;
  [key: string]: string | number | undefined;
}

export interface RunnerDistribution {
  name: string;
  miles: number;
  percentage: number;
  runs: number;
  [key: string]: string | number;
}

export interface DailyActivity {
  date: string;
  miles: number;
  runs: number;
  [key: string]: string | number;
}

export interface TrendData {
  date: string;
  miles: number;
  movingAverage7Day: number | null;
  movingAverage30Day: number | null;
  [key: string]: string | number | null;
}

export type ViewMode = 'overall' | 'personal';

export interface DashboardState {
  data: RunRecord[];
  errors: ParseError[];
  isLoading: boolean;
  selectedPerson: string;
  viewMode: ViewMode;
}
