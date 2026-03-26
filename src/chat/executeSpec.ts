import type { SurveyRow } from '../data/types';
import type { ChartSpec, ExecutedChart } from './types';
import {
  countByField,
  countByFieldOrdered,
  topN,
  avgByGroup,
  percentByGroup,
  avgRating,
} from '../utils/dataTransform';
import { COLORS, PALETTE, AGE_GROUPS, INCOME_LEVELS } from '../utils/chartHelpers';
import { translateChartData } from '../utils/i18nHelpers';

const CHART_HEIGHT = 200;

/** All valid SurveyRow keys for field validation */
const VALID_FIELDS = new Set<string>([
  'gender', 'age', 'ageGroup', 'city', 'cityHe', 'income', 'incomeHe',
  'education', 'educationHe', 'occupation', 'occupationHe', 'maritalStatus',
  'maritalStatusHe', 'religion', 'religionHe', 'numChildren', 'traveledAbroad',
  'frequency', 'travelTypes', 'destination', 'travelMonth', 'duration', 'companion',
  'airportDeparted', 'airportPreferred', 'airportReason', 'flightBooking',
  'ratingFlightPrice', 'ratingFlightTimes', 'ratingAirline', 'ratingFlightDuration', 'ratingAirport',
  'hotelBooking', 'hotelFactors', 'attractionBooking',
  'satDestination', 'satWeather', 'satHotel', 'satAttractions', 'satTransport',
  'decisionMaker',
  'bookingFlightPrice', 'bookingTiming', 'bookingHotelPrice', 'bookingFlexibility',
  'bookingSimplicity', 'bookingBaggage', 'bookingSeating',
  'bookingPlatforms', 'bundleFactors', 'oneStopInterest', 'dilemma', 'freeText',
]);

/** Known orderings for specific fields */
const KNOWN_ORDERS: Record<string, readonly string[]> = {
  ageGroup: AGE_GROUPS,
  income: INCOME_LEVELS,
};

function assertField(field: string): asserts field is keyof SurveyRow {
  if (!VALID_FIELDS.has(field)) {
    throw new Error(`Unknown field "${field}". Check field name spelling.`);
  }
}

function getOrder(field: string, specOrder?: string[]): readonly string[] | undefined {
  if (specOrder && specOrder.length > 0) return specOrder;
  return KNOWN_ORDERS[field];
}

/** Extract unique non-null string values from a field, preserving natural order */
function uniqueValues(data: SurveyRow[], field: keyof SurveyRow): string[] {
  const seen = new Set<string>();
  for (const row of data) {
    const val = row[field];
    if (val !== null && val !== undefined) seen.add(String(val));
  }
  return Array.from(seen);
}

/** Generate a short text summary for chart data */
function summarize(data: { name: string; value: number }[], spec: { title: string; type: string }, format?: (v: number) => string): string {
  if (data.length === 0) return 'No data available.';
  const total = data.reduce((s, d) => s + d.value, 0);
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const top = sorted[0];
  const fmt = format || ((v: number) => String(v));

  if (spec.type === 'percent') {
    return `Highest: ${top.name} at ${fmt(top.value)}. Lowest: ${sorted[sorted.length - 1].name} at ${fmt(sorted[sorted.length - 1].value)}.`;
  }
  if (spec.type === 'multiRating' || spec.type === 'avgByGroup') {
    return `Highest: ${top.name} (${fmt(top.value)}). Lowest: ${sorted[sorted.length - 1].name} (${fmt(sorted[sorted.length - 1].value)}).`;
  }
  // count-based
  const topPct = total > 0 ? Math.round((top.value / total) * 100) : 0;
  return `${top.name} leads with ${top.value} (${topPct}%). Total: ${total}.`;
}

export function executeChartSpec(spec: ChartSpec, data: SurveyRow[]): ExecutedChart & { summary?: string } {
  switch (spec.type) {
    case 'count': {
      assertField(spec.field as string);
      const field = spec.field as keyof SurveyRow;
      const order = getOrder(spec.field as string, spec.order);

      let chartData: { name: string; value: number }[];
      if (spec.top) {
        chartData = topN(data, field, spec.top);
      } else if (order) {
        chartData = countByFieldOrdered(data, field, order);
      } else {
        chartData = countByField(data, field);
      }
      chartData = translateChartData(chartData);

      const countSummary = summarize(chartData, spec);
      if (spec.chartType === 'donut') {
        return { component: 'DonutChart', props: { data: chartData, height: CHART_HEIGHT }, title: spec.title, subtitle: spec.subtitle, summary: countSummary };
      }
      if (spec.chartType === 'horizontal') {
        return { component: 'HorizontalBars', props: { data: chartData, color: COLORS.blue }, title: spec.title, subtitle: spec.subtitle, summary: countSummary };
      }
      return { component: 'SimpleBarChart', props: { data: chartData, height: CHART_HEIGHT }, title: spec.title, subtitle: spec.subtitle, summary: countSummary };
    }

    case 'avgByGroup': {
      assertField(spec.groupField as string);
      assertField(spec.valueField as string);
      const groupField = spec.groupField as keyof SurveyRow;
      const valueField = spec.valueField as keyof SurveyRow;
      const order = getOrder(spec.groupField as string, spec.groupOrder) ?? uniqueValues(data, groupField);

      let chartData = avgByGroup(data, groupField, valueField, order);
      chartData = translateChartData(chartData);

      const avgSummary = summarize(chartData, spec);
      if (spec.chartType === 'rating') {
        return { component: 'RatingBars', props: { data: chartData, color: COLORS.teal }, title: spec.title, subtitle: spec.subtitle, summary: avgSummary };
      }
      if (spec.chartType === 'line') {
        return { component: 'SimpleLineChart', props: { data: chartData, color: COLORS.blue, height: CHART_HEIGHT }, title: spec.title, subtitle: spec.subtitle, summary: avgSummary };
      }
      return { component: 'SimpleBarChart', props: { data: chartData, color: COLORS.blue, height: CHART_HEIGHT }, title: spec.title, subtitle: spec.subtitle, summary: avgSummary };
    }

    case 'percent': {
      assertField(spec.groupField as string);
      assertField(spec.filterField as string);
      const groupField = spec.groupField as keyof SurveyRow;
      const filterField = spec.filterField as keyof SurveyRow;
      const order = getOrder(spec.groupField as string, spec.groupOrder) ?? uniqueValues(data, groupField);
      const filterFn = (r: SurveyRow) => String(r[filterField]) === spec.filterValue;

      let chartData = percentByGroup(data, groupField, filterFn, order);
      const simpleData = translateChartData(chartData.map(d => ({ name: d.name, value: d.value })));
      const formatValue = (v: number) => `${v}%`;

      const pctSummary = summarize(simpleData, spec, formatValue);
      if (spec.chartType === 'line') {
        return { component: 'SimpleLineChart', props: { data: simpleData, color: COLORS.coral, height: CHART_HEIGHT, formatValue }, title: spec.title, subtitle: spec.subtitle, summary: pctSummary };
      }
      return { component: 'SimpleBarChart', props: { data: simpleData, color: COLORS.coral, height: CHART_HEIGHT, formatValue }, title: spec.title, subtitle: spec.subtitle, summary: pctSummary };
    }

    case 'multiRating': {
      for (const f of spec.fields) assertField(f as string);
      const chartData = spec.fields.map((field, i) => ({
        name: spec.labels[i] || (field as string),
        value: avgRating(data, field as keyof SurveyRow),
      }));

      const translatedRatingData = translateChartData(chartData);
      const ratingSummary = summarize(translatedRatingData, spec);
      return { component: 'RatingBars', props: { data: translatedRatingData, color: COLORS.violet }, title: spec.title, subtitle: spec.subtitle, summary: ratingSummary };
    }

    case 'crossTab': {
      assertField(spec.rowField as string);
      assertField(spec.columnField as string);
      const rowField = spec.rowField as keyof SurveyRow;
      const columnField = spec.columnField as keyof SurveyRow;
      const rowOrder = getOrder(spec.rowField as string, spec.rowOrder) ?? uniqueValues(data, rowField);
      const colValues = uniqueValues(data, columnField);

      // Build grouped data: each row has { name, [colValue]: count }
      const grouped: Record<string, Record<string, number>> = {};
      for (const key of rowOrder) {
        grouped[key] = {};
        for (const col of colValues) grouped[key][col] = 0;
      }
      for (const row of data) {
        const rv = String(row[rowField]);
        const cv = String(row[columnField]);
        if (rv in grouped && cv in grouped[rv]) {
          grouped[rv][cv]++;
        }
      }

      const chartData = rowOrder.map(name => {
        const entry: Record<string, string | number> = { name };
        for (const col of colValues) entry[col] = grouped[name][col];
        return entry;
      });

      const bars = colValues.map((col, i) => ({
        dataKey: col,
        color: PALETTE[i % PALETTE.length],
        name: col,
      }));

      return {
        component: 'GroupedBarChart',
        props: { data: chartData, bars, height: CHART_HEIGHT + 40, stacked: spec.chartType === 'stacked' },
        title: spec.title,
        subtitle: spec.subtitle,
        summary: `Cross-tabulation of ${spec.rowField} by ${spec.columnField} across ${rowOrder.length} groups.`,
      };
    }

    case 'text': {
      return { component: 'text', text: spec.answer, title: spec.title, subtitle: spec.subtitle };
    }

    default:
      throw new Error(`Unknown spec type: ${(spec as { type: string }).type}`);
  }
}
