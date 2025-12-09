
export enum ChartType {
  BAR = 'bar',
  LINE = 'line',
  AREA = 'area',
  PIE = 'pie',
  DONUT = 'donut',
  RADAR = 'radar',
  SCATTER = 'scatter',
  RADIAL_BAR = 'radialBar',
  TREEMAP = 'treemap',
  COMPOSED = 'composed',
  FUNNEL = 'funnel'
}

export interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

export interface ChartConfig {
  type: ChartType;
  title: string;
  description: string;
  data: ChartDataPoint[];
  xAxisKey: string;
  dataKeys: string[]; // Keys for the numeric values (series)
  zAxisKey?: string; // Optional: For Scatter/Bubble charts (controls size)
  colors?: string[];
  curveType?: 'monotone' | 'linear' | 'step'; // For Line/Area charts
  rCode?: string; // Generated R code using ggplot2
  pythonCode?: string; // Generated Python code using matplotlib/seaborn
}

export interface IncompatibleChart {
  type: string;
  reason: string;
}

export interface AnalysisResult {
  charts: ChartConfig[];
  incompatible: IncompatibleChart[];
}
