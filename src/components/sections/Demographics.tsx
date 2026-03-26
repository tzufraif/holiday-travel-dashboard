import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { DonutChart } from '../charts/DonutChart';
import { HorizontalBars } from '../charts/HorizontalBars';
import { countByFieldOrdered, topN } from '../../utils/dataTransform';
import { COLORS, AGE_GROUPS, INCOME_LEVELS } from '../../utils/chartHelpers';
import { translateChartData } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

export function Demographics({ data }: Props) {
  const { t } = useTranslation();

  const ageData = useMemo(() =>
    translateChartData(countByFieldOrdered(data, 'ageGroup', AGE_GROUPS)),
  [data, t]);

  const cityData = useMemo(() => topN(data, 'city', 10), [data]);

  const incomeData = useMemo(() =>
    translateChartData(countByFieldOrdered(data, 'income', INCOME_LEVELS)),
  [data, t]);

  const eduOrder = ['BA/BSc', 'Post-HS', 'Full HS', 'MA+', 'Other'] as const;
  const eduData = useMemo(() => translateChartData(countByFieldOrdered(data, 'education', eduOrder)), [data, t]);

  const occOrder = ['Employee', 'Manager', 'Retired', 'Student', 'Self-Employed', 'Other'] as const;
  const occData = useMemo(() => translateChartData(countByFieldOrdered(data, 'occupation', occOrder)), [data, t]);

  const maritalOrder = ['Married', 'Single', 'Divorced', 'Other'] as const;
  const maritalData = useMemo(() => translateChartData(countByFieldOrdered(data, 'maritalStatus', maritalOrder)), [data, t]);

  const religionOrder = ['Jewish', 'Arab'] as const;
  const religionData = useMemo(() => translateChartData(countByFieldOrdered(data, 'religion', religionOrder)), [data, t]);

  return (
    <div style={{ marginTop: 30 }}>
      <SectionHeader num={t('sections.demographics.num')} label={t('sections.demographics.label')} title={t('sections.demographics.title')}
        subtitle={t('sections.demographics.subtitle')} />

      <div className="grid-2">
        <Card icon="👤" iconBg="var(--blue-light)" title={t('cards.genderAge')} filterKey="ageGroups">
          <SimpleBarChart
            data={ageData}
            colors={[COLORS.sky, COLORS.blue, COLORS.teal, COLORS.violet, COLORS.coral, COLORS.rose]}
          />
        </Card>
        <Card icon="🏙️" iconBg="var(--teal-light)" title={t('cards.topCities')} filterKey="cities">
          <HorizontalBars data={cityData} color={COLORS.teal} />
        </Card>
      </div>

      <div className="grid-3">
        <Card icon="💰" iconBg="var(--coral-light)" title={t('cards.income')} filterKey="income">
          <SimpleBarChart
            data={incomeData}
            color={COLORS.blue + '22'}
            horizontal
          />
        </Card>
        <Card icon="🎓" iconBg="var(--violet-light)" title={t('cards.education')} filterKey="education">
          <DonutChart data={eduData} colors={[COLORS.blue, COLORS.teal, COLORS.coral, COLORS.violet, COLORS.slate]} />
        </Card>
        <Card icon="💼" iconBg="var(--green-light)" title={t('cards.occupation')}>
          <DonutChart data={occData} colors={[COLORS.teal, COLORS.blue, COLORS.coral, COLORS.violet, COLORS.green, COLORS.slate]} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="💍" iconBg="var(--rose-light)" title={t('cards.marital')} filterKey="maritalStatus">
          <DonutChart
            data={maritalData}
            colors={[COLORS.blue, COLORS.teal, COLORS.coral, COLORS.slate]}
            legendPosition="right"
          />
        </Card>
        <Card icon="✡️" iconBg="var(--blue-light)" title={t('cards.religion')} filterKey="religion">
          <DonutChart
            data={religionData}
            colors={[COLORS.blue, COLORS.teal]}
            legendPosition="right"
          />
        </Card>
      </div>
    </div>
  );
}
