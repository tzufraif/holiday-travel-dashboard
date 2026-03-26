import type { SurveyRow } from '../data/types';

export function countByField(rows: SurveyRow[], field: keyof SurveyRow): { name: string; value: number }[] {
  const counts: Record<string, number> = {};
  rows.forEach(r => {
    const val = r[field];
    if (val !== null && val !== undefined) {
      const key = String(val);
      counts[key] = (counts[key] || 0) + 1;
    }
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export function countByFieldOrdered(
  rows: SurveyRow[],
  field: keyof SurveyRow,
  order: readonly string[]
): { name: string; value: number }[] {
  const counts: Record<string, number> = {};
  order.forEach(k => { counts[k] = 0; });
  rows.forEach(r => {
    const val = r[field];
    if (val !== null && val !== undefined) {
      const key = String(val);
      if (key in counts) counts[key]++;
    }
  });
  return order.map(name => ({ name, value: counts[name] || 0 }));
}

export function topN(rows: SurveyRow[], field: keyof SurveyRow, n: number): { name: string; value: number }[] {
  return countByField(rows, field)
    .sort((a, b) => b.value - a.value)
    .slice(0, n);
}

export function avgByGroup(
  rows: SurveyRow[],
  groupField: keyof SurveyRow,
  valueField: keyof SurveyRow,
  groupOrder: readonly string[]
): { name: string; value: number }[] {
  const sums: Record<string, { total: number; count: number }> = {};
  groupOrder.forEach(k => { sums[k] = { total: 0, count: 0 }; });
  rows.forEach(r => {
    const group = String(r[groupField]);
    const val = r[valueField];
    if (group in sums && typeof val === 'number' && val !== null) {
      sums[group].total += val;
      sums[group].count++;
    }
  });
  return groupOrder.map(name => ({
    name,
    value: sums[name].count > 0 ? Math.round((sums[name].total / sums[name].count) * 100) / 100 : 0,
  }));
}

export function percentByGroup(
  rows: SurveyRow[],
  groupField: keyof SurveyRow,
  filterFn: (r: SurveyRow) => boolean,
  groupOrder: readonly string[]
): { name: string; value: number; total: number; count: number }[] {
  const groups: Record<string, { total: number; match: number }> = {};
  groupOrder.forEach(k => { groups[k] = { total: 0, match: 0 }; });
  rows.forEach(r => {
    const group = String(r[groupField]);
    if (group in groups) {
      groups[group].total++;
      if (filterFn(r)) groups[group].match++;
    }
  });
  return groupOrder.map(name => ({
    name,
    value: groups[name].total > 0 ? Math.round((groups[name].match / groups[name].total) * 1000) / 10 : 0,
    total: groups[name].total,
    count: groups[name].match,
  }));
}

export function avgRating(rows: SurveyRow[], field: keyof SurveyRow): number {
  let sum = 0, count = 0;
  rows.forEach(r => {
    const val = r[field];
    if (typeof val === 'number' && val !== null) { sum += val; count++; }
  });
  return count > 0 ? Math.round((sum / count) * 100) / 100 : 0;
}
