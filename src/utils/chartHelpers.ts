export const COLORS = {
  blue: '#2563EB',
  teal: '#0D9488',
  coral: '#F97316',
  rose: '#E11D48',
  violet: '#7C3AED',
  green: '#16A34A',
  amber: '#D97706',
  slate: '#64748B',
  sky: '#0EA5E9',
  pink: '#EC4899',
  lime: '#84CC16',
  indigo: '#6366F1',
} as const;

export const PALETTE = [
  COLORS.blue, COLORS.teal, COLORS.coral, COLORS.violet,
  COLORS.rose, COLORS.green, COLORS.amber, COLORS.sky,
  COLORS.pink, COLORS.slate, COLORS.indigo,
];

export const AGE_GROUPS = ['18-24', '25-34', '35-44', '45-54', '55-64', '65+'] as const;
export const INCOME_LEVELS = ['Well Below Average', 'Slightly Below Average', 'Average', 'Slightly Above Average', 'Well Above Average'] as const;
