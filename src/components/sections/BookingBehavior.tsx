import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { DonutChart } from '../charts/DonutChart';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { HorizontalBars } from '../charts/HorizontalBars';
import { RatingBars } from '../charts/RatingBars';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { countByFieldOrdered, avgRating } from '../../utils/dataTransform';
import { COLORS } from '../../utils/chartHelpers';
import { translateChartData, td } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

export function BookingBehavior({ data }: Props) {
  const { t } = useTranslation();
  const travelers = useMemo(() => data.filter(r => r.traveledAbroad), [data]);

  // Airport preference
  const airportData = useMemo(() => {
    const airports = ['Ben Gurion (TLV)', 'Haifa', "Don't mind", 'Ramon'];
    const departed: Record<string, number> = {};
    const preferred: Record<string, number> = {};
    airports.forEach(a => { departed[a] = 0; preferred[a] = 0; });

    travelers.forEach(r => {
      if (r.airportDeparted && r.airportDeparted in departed) departed[r.airportDeparted]++;
      r.airportPreferred.forEach(p => { if (p in preferred) preferred[p]++; });
    });

    const depLabel = t('chartLabels.departedFrom');
    const prefLabel = t('chartLabels.wouldPrefer');
    return airports.map(name => ({ name: td(name), [depLabel]: departed[name], [prefLabel]: preferred[name] }));
  }, [travelers, t]);

  const flightBookOrder = ['Airline Website', 'Comparison Sites', 'Travel Agency', 'Other'] as const;
  const flightBookData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'flightBooking', flightBookOrder)), [travelers, t]);

  const hotelBookOrder = ['Comparison Sites', 'Hotel Website', 'Package Deal', 'Travel Agency', 'Airbnb', 'Other'] as const;
  const hotelBookData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'hotelBooking', hotelBookOrder)), [travelers, t]);

  const flightRatings = useMemo(() => [
    { name: t('chartLabels.price'), value: avgRating(travelers, 'ratingFlightPrice') },
    { name: t('chartLabels.flightTimes'), value: avgRating(travelers, 'ratingFlightTimes') },
    { name: t('chartLabels.airline'), value: avgRating(travelers, 'ratingAirline') },
    { name: t('chartLabels.flightDuration'), value: avgRating(travelers, 'ratingFlightDuration') },
    { name: t('chartLabels.airportLabel'), value: avgRating(travelers, 'ratingAirport') },
  ], [travelers, t]);

  const satRatings = useMemo(() => [
    { name: t('chartLabels.destination'), value: avgRating(travelers, 'satDestination') },
    { name: t('chartLabels.weather'), value: avgRating(travelers, 'satWeather') },
    { name: t('chartLabels.hotel'), value: avgRating(travelers, 'satHotel') },
    { name: t('chartLabels.attractions'), value: avgRating(travelers, 'satAttractions') },
    { name: t('chartLabels.transport'), value: avgRating(travelers, 'satTransport') },
  ], [travelers, t]);

  const bookingRatings = useMemo(() => [
    { name: t('chartLabels.flightPrice'), value: avgRating(travelers, 'bookingFlightPrice') },
    { name: t('chartLabels.timing'), value: avgRating(travelers, 'bookingTiming') },
    { name: t('chartLabels.hotelPrice'), value: avgRating(travelers, 'bookingHotelPrice') },
    { name: t('chartLabels.flexibility'), value: avgRating(travelers, 'bookingFlexibility') },
    { name: t('chartLabels.simplicity'), value: avgRating(travelers, 'bookingSimplicity') },
    { name: t('chartLabels.baggage'), value: avgRating(travelers, 'bookingBaggage') },
    { name: t('chartLabels.seating'), value: avgRating(travelers, 'bookingSeating') },
  ], [travelers, t]);

  const dilemmaOrder = ['Choosing Hotel', 'Choosing Flight', 'Comparing Options', 'No Major Dilemma', 'Choosing Dest.', 'Payment', 'Cancellation Terms'] as const;
  const dilemmaData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'dilemma', dilemmaOrder)), [travelers, t]);

  const decisionOrder = ['Together', 'Myself', 'Spouse', 'Friends', 'Other'] as const;
  const decisionData = useMemo(() => translateChartData(countByFieldOrdered(travelers, 'decisionMaker', decisionOrder)), [travelers, t]);

  const depLabel = t('chartLabels.departedFrom');
  const prefLabel = t('chartLabels.wouldPrefer');

  // Calculate note percentages from raw data
  const benGurionDep = useMemo(() => {
    const departed: Record<string, number> = { 'Ben Gurion (TLV)': 0, 'Haifa': 0, "Don't mind": 0, 'Ramon': 0 };
    travelers.forEach(r => { if (r.airportDeparted && r.airportDeparted in departed) departed[r.airportDeparted]++; });
    return departed;
  }, [travelers]);
  const haifaPrefCount = useMemo(() => {
    let count = 0;
    travelers.forEach(r => { r.airportPreferred.forEach(p => { if (p === 'Haifa') count++; }); });
    return count;
  }, [travelers]);

  return (
    <div>
      <SectionHeader num={t('sections.bookingBehavior.num')} label={t('sections.bookingBehavior.label')} title={t('sections.bookingBehavior.title')}
        subtitle={t('sections.bookingBehavior.subtitle')} />

      <div className="grid-2">
        <Card icon="🛫" iconBg="var(--blue-light)" title={t('cards.airport')}
          note={t('cards.airportNote', {
            benGurionPct: Math.round((benGurionDep['Ben Gurion (TLV)'] / travelers.length) * 100),
            haifaPct: Math.round((haifaPrefCount / travelers.length) * 100),
          })}>
          <GroupedBarChart
            data={airportData}
            bars={[
              { dataKey: depLabel, color: COLORS.blue, name: depLabel },
              { dataKey: prefLabel, color: COLORS.teal, name: prefLabel },
            ]}
          />
        </Card>
        <Card icon="🔍" iconBg="var(--teal-light)" title={t('cards.flightBooking')} filterKey="flightBooking">
          <DonutChart data={flightBookData} colors={[COLORS.blue, COLORS.teal, COLORS.coral, COLORS.slate]} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🏨" iconBg="var(--coral-light)" title={t('cards.hotelBooking')} filterKey="hotelBooking">
          <DonutChart data={hotelBookData} colors={[COLORS.blue, COLORS.teal, COLORS.coral, COLORS.violet, COLORS.green, COLORS.slate]} />
        </Card>
        <Card icon="⭐" iconBg="var(--violet-light)" title={t('cards.flightFactors')}>
          <RatingBars data={flightRatings} color={COLORS.violet} />
          <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 12 }}>
            {t('cards.ratingScale')}
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🤔" iconBg="var(--green-light)" title={t('cards.dilemma')} filterKey="dilemma">
          <HorizontalBars data={dilemmaData} color={COLORS.green} labelWidth={110} />
        </Card>
        <Card icon="🎯" iconBg="var(--rose-light)" title={t('cards.satisfaction')}>
          <RatingBars data={satRatings} color={COLORS.teal} />
          <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 12 }}>
            {t('cards.satisfactionNote')}
          </div>
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="👨‍👩‍👧" iconBg="var(--blue-light)" title={t('cards.decisionMaker')} filterKey="decisionMaker">
          <SimpleBarChart
            data={decisionData}
            colors={[COLORS.blue, COLORS.teal, COLORS.rose, COLORS.violet, COLORS.slate]}
            height={220}
          />
        </Card>
        <Card icon="📦" iconBg="var(--teal-light)" title={t('cards.bookingFactors')}>
          <RatingBars data={bookingRatings} color={COLORS.blue} />
        </Card>
      </div>
    </div>
  );
}
