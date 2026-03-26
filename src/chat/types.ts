import type { SurveyRow } from '../data/types';

/* ── Chart spec types (what the LLM outputs) ── */

interface BaseSpec {
  title: string;
  subtitle?: string;
}

export interface CountSpec extends BaseSpec {
  type: 'count';
  field: keyof SurveyRow;
  chartType: 'bar' | 'donut' | 'horizontal';
  top?: number;
  order?: string[];
}

export interface AvgByGroupSpec extends BaseSpec {
  type: 'avgByGroup';
  groupField: keyof SurveyRow;
  valueField: keyof SurveyRow;
  chartType: 'bar' | 'line' | 'rating';
  groupOrder?: string[];
}

export interface PercentSpec extends BaseSpec {
  type: 'percent';
  groupField: keyof SurveyRow;
  filterField: keyof SurveyRow;
  filterValue: string;
  chartType: 'bar' | 'line';
  groupOrder?: string[];
}

export interface MultiRatingSpec extends BaseSpec {
  type: 'multiRating';
  fields: (keyof SurveyRow)[];
  labels: string[];
  chartType: 'rating';
}

export interface CrossTabSpec extends BaseSpec {
  type: 'crossTab';
  rowField: keyof SurveyRow;
  columnField: keyof SurveyRow;
  chartType: 'grouped' | 'stacked';
  rowOrder?: string[];
}

export interface TextSpec extends BaseSpec {
  type: 'text';
  answer: string;
}

export type ChartSpec =
  | CountSpec
  | AvgByGroupSpec
  | PercentSpec
  | MultiRatingSpec
  | CrossTabSpec
  | TextSpec;

/* ── Executed chart result (ready to render) ── */

export type ExecutedChart =
  | { component: 'SimpleBarChart'; props: { data: { name: string; value: number }[]; color?: string; colors?: string[]; height?: number; formatValue?: (v: number) => string }; title: string; subtitle?: string }
  | { component: 'DonutChart'; props: { data: { name: string; value: number }[]; height?: number }; title: string; subtitle?: string }
  | { component: 'HorizontalBars'; props: { data: { name: string; value: number }[]; color?: string }; title: string; subtitle?: string }
  | { component: 'SimpleLineChart'; props: { data: { name: string; value: number }[]; color: string; height?: number; formatValue?: (v: number) => string }; title: string; subtitle?: string }
  | { component: 'RatingBars'; props: { data: { name: string; value: number }[]; color: string }; title: string; subtitle?: string }
  | { component: 'GroupedBarChart'; props: { data: Record<string, string | number>[]; bars: { dataKey: string; color: string; name: string }[]; height?: number; stacked?: boolean }; title: string; subtitle?: string }
  | { component: 'text'; text: string; title: string; subtitle?: string };

/** Every non-text ExecutedChart carries a summary string describing the data */
export type ChartWithSummary = Exclude<ExecutedChart, { component: 'text' }> & { summary: string };

/* ── Chat message ── */

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  chart?: ExecutedChart & { summary?: string };
  error?: string;
  loading?: boolean;
  useFilters: boolean;
}
