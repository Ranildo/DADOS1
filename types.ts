
export interface DataRow {
  [key: string]: any;
}

export type ChartType = 'BAR' | 'PIE' | 'FUNNEL';

export interface ColumnConfig {
  xAxis: string;
  yAxis: string;
}

// Added index signature to fix 'Index signature for type string is missing' error when using Recharts components
export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: any;
}
