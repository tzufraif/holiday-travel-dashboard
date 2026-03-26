import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { SimpleLineChart } from '../charts/SimpleLineChart';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { percentByGroup, avgByGroup } from '../../utils/dataTransform';
import { COLORS, AGE_GROUPS, INCOME_LEVELS } from '../../utils/chartHelpers';
import { translateChartData, td } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

export function CrossAnalysis({ data }: Props) {
  const { t } = useTranslation();

  const travelByIncome = useMemo(() =>
    translateChartData(percentByGroup(data, 'income', r => r.traveledAbroad, INCOME_LEVELS)),
  [data, t]);

  const travelByAge = useMemo(() =>
    translateChartData(percentByGroup(data, 'ageGroup', r => r.traveledAbroad, AGE_GROUPS)),
  [data, t]);

  const airportByRegion = useMemo(() => {
    const haifaCities = ['חיפה', 'קרית מוצקין', 'קרית אתא', 'קרית ביאליק', 'קרית ים', 'טירת הכרמל', 'נשר'];
    const travelers = data.filter(r => r.traveledAbroad);
    const haifaArea = travelers.filter(r => r.city && haifaCities.includes(r.city));
    const otherArea = travelers.filter(r => r.city && !haifaCities.includes(r.city));
    const countPref = (rows: SurveyRow[], airport: string) =>
      rows.filter(r => r.airportPreferred.includes(airport)).length;
    const bgLabel = t('chartLabels.preferBenGurion');
    const hLabel = t('chartLabels.preferHaifa');
    return [
      { name: t('chartLabels.haifaAreaResidents'), [bgLabel]: countPref(haifaArea, 'Ben Gurion (TLV)'), [hLabel]: countPref(haifaArea, 'Haifa') },
      { name: t('chartLabels.otherRegions'), [bgLabel]: countPref(otherArea, 'Ben Gurion (TLV)'), [hLabel]: countPref(otherArea, 'Haifa') },
    ];
  }, [data, t]);

  const compByAge = useMemo(() => {
    const travelers = data.filter(r => r.traveledAbroad);
    return AGE_GROUPS.map(ag => {
      const group = travelers.filter(r => r.ageGroup === ag);
      return {
        name: td(ag),
        [t('chartLabels.couple')]: group.filter(r => r.companion === 'Couple').length,
        [t('chartLabels.family')]: group.filter(r => r.companion === 'Family w/ kids').length,
        [t('chartLabels.friends')]: group.filter(r => r.companion === 'Friends').length,
      };
    });
  }, [data, t]);

  const bookByAge = useMemo(() => {
    const travelers = data.filter(r => r.traveledAbroad);
    return AGE_GROUPS.slice(1).map(ag => {
      const group = travelers.filter(r => r.ageGroup === ag);
      return {
        name: td(ag),
        [t('chartLabels.airlineSite')]: group.filter(r => r.flightBooking === 'Airline Website').length,
        [t('chartLabels.comparison')]: group.filter(r => r.flightBooking === 'Comparison Sites').length,
        [t('chartLabels.travelAgency')]: group.filter(r => r.flightBooking === 'Travel Agency').length,
      };
    });
  }, [data, t]);

  const oneStopByAge = useMemo(() =>
    translateChartData(avgByGroup(data.filter(r => r.traveledAbroad), 'ageGroup', 'oneStopInterest', AGE_GROUPS)),
  [data, t]);

  const destByIncome = useMemo(() => {
    const travelers = data.filter(r => r.traveledAbroad);
    const highIncome = travelers.filter(r => r.income === 'Slightly Above Average' || r.income === 'Well Above Average');
    const lowIncome = travelers.filter(r => r.income === 'Well Below Average' || r.income === 'Slightly Below Average');
    const hiLabel = t('chartLabels.higherIncome');
    const loLabel = t('chartLabels.lowerIncome');
    const dests = ['Budapest', 'Greece', 'Cyprus', 'Prague', 'Thailand', 'Dubai', 'Rome', 'Italy'];
    return dests.map(d => ({
      name: d,
      [hiLabel]: highIncome.filter(r => r.destination?.toLowerCase().includes(d.toLowerCase())).length,
      [loLabel]: lowIncome.filter(r => r.destination?.toLowerCase().includes(d.toLowerCase())).length,
    }));
  }, [data, t]);

  const priceSens = useMemo(() => {
    const travelers = data.filter(r => r.traveledAbroad);
    return INCOME_LEVELS.map(inc => {
      const group = travelers.filter(r => r.income === inc);
      const vals = group.map(r => r.ratingFlightPrice).filter((v): v is number => v !== null);
      return {
        name: td(inc.replace(' Average', '').replace('Slightly ', 'Sl. ')),
        value: vals.length > 0 ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 100) / 100 : 0,
      };
    });
  }, [data, t]);

  const bgLabel = t('chartLabels.preferBenGurion');
  const hLabel = t('chartLabels.preferHaifa');
  const coupleLabel = t('chartLabels.couple');
  const familyLabel = t('chartLabels.family');
  const friendsLabel = t('chartLabels.friends');
  const airlineLabel = t('chartLabels.airlineSite');
  const compLabel = t('chartLabels.comparison');
  const agencyLabel = t('chartLabels.travelAgency');
  const hiLabel = t('chartLabels.higherIncome');
  const loLabel = t('chartLabels.lowerIncome');

  return (
    <div>
      <SectionHeader num={t('sections.crossAnalysis.num')} label={t('sections.crossAnalysis.label')} title={t('sections.crossAnalysis.title')}
        subtitle={t('sections.crossAnalysis.subtitle')} />

      <div className="grid-2">
        <Card icon="💰✈️" iconBg="var(--blue-light)" title={t('cards.travelByIncome')} filterKey="income">
          <SimpleBarChart data={travelByIncome} colors={[COLORS.slate, '#6B7FA0', COLORS.blue + 'AA', COLORS.blue, COLORS.blue]} height={260} formatValue={v => `${v}%`} yDomain={[0, 100]} />
        </Card>
        <Card icon="📊" iconBg="var(--coral-light)" title={t('cards.travelByAge')} filterKey="ageGroups">
          <SimpleLineChart data={travelByAge} color={COLORS.coral} yDomain={[50, 100]} formatValue={v => `${v}%`} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🛬" iconBg="var(--teal-light)" title={t('cards.airportByRegion')} filterKey="cities">
          <GroupedBarChart data={airportByRegion} bars={[
            { dataKey: bgLabel, color: COLORS.blue, name: bgLabel },
            { dataKey: hLabel, color: COLORS.teal, name: hLabel },
          ]} />
        </Card>
        <Card icon="👥📊" iconBg="var(--violet-light)" title={t('cards.companionsByAge')} filterKey="companions">
          <GroupedBarChart data={compByAge} bars={[
            { dataKey: coupleLabel, color: COLORS.rose, name: coupleLabel },
            { dataKey: familyLabel, color: COLORS.blue, name: familyLabel },
            { dataKey: friendsLabel, color: COLORS.teal, name: friendsLabel },
          ]} stacked />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🔄" iconBg="var(--rose-light)" title={t('cards.bookingByAge')} filterKey="flightBooking">
          <GroupedBarChart data={bookByAge} bars={[
            { dataKey: airlineLabel, color: COLORS.blue, name: airlineLabel },
            { dataKey: compLabel, color: COLORS.teal, name: compLabel },
            { dataKey: agencyLabel, color: COLORS.coral, name: agencyLabel },
          ]} />
        </Card>
        <Card icon="🏪" iconBg="var(--green-light)" title={t('cards.oneStopByAge')} filterKey="ageGroups">
          <SimpleBarChart data={oneStopByAge} color={COLORS.violet} height={260} yDomain={[1, 5]} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🗺️" iconBg="var(--blue-light)" title={t('cards.destByIncome')} filterKey="income">
          <GroupedBarChart data={destByIncome} bars={[
            { dataKey: hiLabel, color: COLORS.blue, name: hiLabel },
            { dataKey: loLabel, color: COLORS.coral, name: loLabel },
          ]} />
        </Card>
        <Card icon="💵" iconBg="var(--coral-light)" title={t('cards.priceSensitivity')} filterKey="income">
          <SimpleLineChart data={priceSens} color={COLORS.green} yDomain={[3.5, 5]} />
        </Card>
      </div>
    </div>
  );
}
