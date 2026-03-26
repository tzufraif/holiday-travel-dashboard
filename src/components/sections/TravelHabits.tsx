import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { DonutChart } from '../charts/DonutChart';
import { HorizontalBars } from '../charts/HorizontalBars';
import { countByFieldOrdered, topN } from '../../utils/dataTransform';
import { COLORS, PALETTE } from '../../utils/chartHelpers';
import { translateChartData } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

export function TravelHabits({ data }: Props) {
  const { t } = useTranslation();
  const travelers = useMemo(() => data.filter(r => r.traveledAbroad), [data]);

  const freqOrder = ['< Once/yr', 'Once/yr', 'Twice/yr', '3 times/yr', '4+ times/yr'] as const;
  const freqData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'frequency', freqOrder)), [travelers, t]);

  const monthOrder = ['Jan-Feb', 'Mar-Apr', 'May-Jun', 'Jul-Aug', 'Sep-Oct', 'Nov-Dec'] as const;
  const monthData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'travelMonth', monthOrder)), [travelers, t]);

  const destData = useMemo(() => topN(travelers, 'destination', 11), [travelers]);

  const durOrder = ['2-3 nights', '4-5 nights', '6-7 nights', '8+ nights'] as const;
  const durData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'duration', durOrder)), [travelers, t]);

  const compOrder = ['Couple', 'Family w/ kids', 'Friends', 'Other', 'Solo'] as const;
  const compData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'companion', compOrder)), [travelers, t]);

  return (
    <div>
      <SectionHeader num={t('sections.travelHabits.num')} label={t('sections.travelHabits.label')} title={t('sections.travelHabits.title')}
        subtitle={t('sections.travelHabits.subtitle', { count: travelers.length })} />

      <div className="grid-2">
        <Card icon="✈️" iconBg="var(--blue-light)" title={t('cards.frequency')} filterKey="frequency">
          <SimpleBarChart
            data={freqData}
            colors={[COLORS.slate, COLORS.blue, COLORS.teal, COLORS.coral, COLORS.rose]}
            height={250}
          />
        </Card>
        <Card icon="📅" iconBg="var(--coral-light)" title={t('cards.months')} filterKey="travelMonth">
          <SimpleBarChart data={monthData} color={COLORS.coral} height={250} />
        </Card>
      </div>

      <div className="grid-3">
        <Card icon="🌍" iconBg="var(--teal-light)" title={t('cards.destinations')}>
          <HorizontalBars data={destData} colors={PALETTE} labelWidth={80} />
        </Card>
        <Card icon="🌙" iconBg="var(--violet-light)" title={t('cards.duration')} filterKey="duration">
          <DonutChart data={durData} colors={[COLORS.slate, COLORS.blue, COLORS.teal, COLORS.coral]} />
        </Card>
        <Card icon="👥" iconBg="var(--rose-light)" title={t('cards.companions')} filterKey="companions">
          <DonutChart data={compData} colors={[COLORS.rose, COLORS.blue, COLORS.teal, COLORS.slate, COLORS.violet]} />
        </Card>
      </div>
    </div>
  );
}
