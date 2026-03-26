import i18n from '../i18n/config';

/**
 * Translate a data value (chart label, filter option) using the dataValues map.
 * Falls back to the original English value if no translation found.
 */
export function td(value: string): string {
  const translated = i18n.t(`dataValues.${value}`, { defaultValue: '' });
  return translated || value;
}

/**
 * Translate an array of { name, value } chart data items.
 */
export function translateChartData<T extends { name: string }>(data: T[]): T[] {
  return data.map(item => ({ ...item, name: td(item.name) }));
}
