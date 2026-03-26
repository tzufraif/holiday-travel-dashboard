import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { Heatmap } from '../charts/Heatmap';
import { FunnelChart } from '../charts/FunnelChart';
import { RadarChartComponent } from '../charts/RadarChart';
import { BubbleChart } from '../charts/BubbleChart';
import { FlowDiagram } from '../charts/FlowDiagram';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { avgRating } from '../../utils/dataTransform';
import { COLORS, AGE_GROUPS } from '../../utils/chartHelpers';
import { td } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

export function AdvancedAnalysis({ data }: Props) {
  const { t } = useTranslation();
  const travelers = useMemo(() => data.filter(r => r.traveledAbroad), [data]);

  // ─── 1. Heatmap: Age Group × Flight Factor Importance ──────────────
  const heatmapData = useMemo(() => {
    const factors: { field: keyof SurveyRow; label: string }[] = [
      { field: 'ratingFlightPrice', label: t('chartLabels.price') },
      { field: 'ratingFlightTimes', label: t('chartLabels.flightTimes') },
      { field: 'ratingAirline', label: t('chartLabels.airline') },
      { field: 'ratingFlightDuration', label: t('chartLabels.flightDuration') },
      { field: 'ratingAirport', label: t('chartLabels.airportLabel') },
    ];

    const rows = AGE_GROUPS.map(ag => td(ag));
    const cols = factors.map(f => f.label);
    const values = AGE_GROUPS.map(ag => {
      const group = travelers.filter(r => r.ageGroup === ag);
      return factors.map(f => avgRating(group, f.field));
    });

    return { rows, cols, values };
  }, [travelers, t]);

  // ─── 2. Funnel: Market Opportunity ─────────────────────────────────
  const funnelSteps = useMemo(() => {
    const total = data.length;
    const trav = travelers.length;
    const haifaPref = travelers.filter(r => r.airportPreferred.includes('Haifa')).length;
    const oneStop45 = travelers.filter(r => r.oneStopInterest !== null && r.oneStopInterest >= 4).length;
    // Addressable = Haifa pref AND one-stop 4-5
    const addressable = travelers.filter(
      r => r.airportPreferred.includes('Haifa') && r.oneStopInterest !== null && r.oneStopInterest >= 4
    ).length;

    return [
      { label: t('advanced.funnelRespondents'), value: total, color: COLORS.blue },
      { label: t('advanced.funnelTravelers'), value: trav, color: COLORS.teal },
      { label: t('advanced.funnelHaifaPref'), value: haifaPref, color: COLORS.violet },
      { label: t('advanced.funnelOneStop'), value: oneStop45, color: COLORS.coral },
      { label: t('advanced.funnelAddressable'), value: addressable, color: COLORS.rose },
    ];
  }, [data, travelers, t]);

  // ─── 3. Radar: Persona Comparison ──────────────────────────────────
  const radarData = useMemo(() => {
    // Define persona filters (simplified from TargetPersonas static data)
    const personaDefs: { name: string; filter: (r: SurveyRow) => boolean; color: string }[] = [
      {
        name: t('advanced.persona1Short'),
        filter: r => (r.maritalStatus === 'Married') && (r.ageGroup === '35-44' || r.ageGroup === '45-54') && r.companion === 'Family w/ kids',
        color: COLORS.blue,
      },
      {
        name: t('advanced.persona2Short'),
        filter: r => (r.ageGroup === '55-64' || r.ageGroup === '65+') && r.companion === 'Couple',
        color: COLORS.teal,
      },
      {
        name: t('advanced.persona3Short'),
        filter: r => (r.maritalStatus === 'Single' || r.maritalStatus === 'Divorced') && (r.ageGroup === '25-34' || r.ageGroup === '35-44' || r.ageGroup === '45-54'),
        color: COLORS.coral,
      },
      {
        name: t('advanced.persona4Short'),
        filter: r => r.ageGroup === '25-34',
        color: COLORS.violet,
      },
      {
        name: t('advanced.persona5Short'),
        filter: r => r.religion === 'Arab',
        color: COLORS.rose,
      },
    ];

    const metrics = [
      { key: 'haifaPref', label: t('advanced.radarHaifaPref') },
      { key: 'oneStop', label: t('advanced.radarOneStop') },
      { key: 'priceSens', label: t('advanced.radarPrice') },
      { key: 'digital', label: t('advanced.radarDigital') },
      { key: 'packageRate', label: t('advanced.radarPackage') },
    ];

    const computeMetrics = (group: SurveyRow[]) => {
      if (group.length === 0) return { haifaPref: 0, oneStop: 0, priceSens: 0, digital: 0, packageRate: 0 };
      const haifaPref = Math.round((group.filter(r => r.airportPreferred.includes('Haifa')).length / group.length) * 100);
      const oneStopVals = group.map(r => r.oneStopInterest).filter((v): v is number => v !== null);
      const oneStop = oneStopVals.length > 0 ? Math.round((oneStopVals.reduce((s, v) => s + v, 0) / oneStopVals.length) * 20) : 0; // Scale 1-5 → 0-100
      const priceVals = group.map(r => r.ratingFlightPrice).filter((v): v is number => v !== null);
      const priceSens = priceVals.length > 0 ? Math.round((priceVals.reduce((s, v) => s + v, 0) / priceVals.length) * 20) : 0;
      const digital = Math.round((group.filter(r => r.flightBooking === 'Airline Website' || r.flightBooking === 'Comparison Sites').length / group.length) * 100);
      const packageRate = Math.round((group.filter(r => r.hotelBooking === 'Package Deal').length / group.length) * 100);
      return { haifaPref, oneStop, priceSens, digital, packageRate };
    };

    const personaMetrics = personaDefs.map(p => ({
      ...p,
      metrics: computeMetrics(travelers.filter(p.filter)),
    }));

    const chartData = metrics.map(m => {
      const row: Record<string, string | number> = { metric: m.label };
      personaMetrics.forEach(p => { row[p.name] = p.metrics[m.key as keyof typeof p.metrics]; });
      return row;
    });

    const series = personaMetrics.map(p => ({
      dataKey: p.name, name: p.name, color: p.color,
    }));

    return { chartData, series };
  }, [travelers, t]);

  // ─── 4. Bubble: One-Stop vs Haifa Pref by Persona ─────────────────
  const bubbleData = useMemo(() => {
    const personaDefs: { name: string; filter: (r: SurveyRow) => boolean; color: string }[] = [
      { name: t('advanced.persona1Short'), filter: r => (r.maritalStatus === 'Married') && (r.ageGroup === '35-44' || r.ageGroup === '45-54') && r.companion === 'Family w/ kids', color: COLORS.blue },
      { name: t('advanced.persona2Short'), filter: r => (r.ageGroup === '55-64' || r.ageGroup === '65+') && r.companion === 'Couple', color: COLORS.teal },
      { name: t('advanced.persona3Short'), filter: r => (r.maritalStatus === 'Single' || r.maritalStatus === 'Divorced') && (r.ageGroup === '25-34' || r.ageGroup === '35-44' || r.ageGroup === '45-54'), color: COLORS.coral },
      { name: t('advanced.persona4Short'), filter: r => r.ageGroup === '25-34', color: COLORS.violet },
      { name: t('advanced.persona5Short'), filter: r => r.religion === 'Arab', color: COLORS.rose },
    ];

    return personaDefs.map(p => {
      const group = travelers.filter(p.filter);
      const haifaPct = group.length > 0 ? Math.round((group.filter(r => r.airportPreferred.includes('Haifa')).length / group.length) * 100) : 0;
      const oneStopVals = group.map(r => r.oneStopInterest).filter((v): v is number => v !== null);
      const oneStopPct = group.length > 0 ? Math.round((oneStopVals.filter(v => v >= 4).length / group.length) * 100) : 0;
      return { name: p.name, x: haifaPct, y: oneStopPct, z: group.length, color: p.color };
    });
  }, [travelers, t]);

  // ─── 5. Flow: Income → Booking → Destination Type ──────────────────
  const flowData = useMemo(() => {
    const incomeGroups = [
      { label: t('advanced.flowHighIncome'), filter: (r: SurveyRow) => r.income === 'Slightly Above Average' || r.income === 'Well Above Average', color: COLORS.blue },
      { label: t('advanced.flowMidIncome'), filter: (r: SurveyRow) => r.income === 'Average', color: COLORS.teal },
      { label: t('advanced.flowLowIncome'), filter: (r: SurveyRow) => r.income === 'Well Below Average' || r.income === 'Slightly Below Average', color: COLORS.coral },
    ];

    const bookingMethods = [
      { label: td('Airline Website'), match: 'Airline Website', color: COLORS.blue },
      { label: td('Comparison Sites'), match: 'Comparison Sites', color: COLORS.violet },
      { label: td('Travel Agency'), match: 'Travel Agency', color: COLORS.green },
      { label: td('Other'), match: 'Other', color: COLORS.slate },
    ];

    const destTypes = [
      { label: t('advanced.flowEuropeShort'), match: (d: string | null) => d ? /greece|cyprus|budapest|prague|rome|italy|athens/i.test(d) : false, color: COLORS.teal },
      { label: t('advanced.flowLongHaul'), match: (d: string | null) => d ? /thailand|dubai|india|usa|brazil/i.test(d) : false, color: COLORS.coral },
      { label: t('advanced.flowOther'), match: () => true, color: COLORS.slate },
    ];

    // Count nodes
    const incomeNodes = incomeGroups.map(ig => ({
      label: ig.label,
      value: travelers.filter(ig.filter).length,
      color: ig.color,
    }));

    const bookingNodes = bookingMethods.map(bm => ({
      label: bm.label,
      value: travelers.filter(r => r.flightBooking === bm.match).length,
      color: bm.color,
    }));

    const destNodes = destTypes.map(dt => {
      const matched = travelers.filter(r => {
        if (dt.label === t('advanced.flowOther')) {
          return !(/greece|cyprus|budapest|prague|rome|italy|athens|thailand|dubai|india|usa|brazil/i.test(r.destination || ''));
        }
        return dt.match(r.destination);
      });
      return { label: dt.label, value: matched.length, color: dt.color };
    });

    // Build links (income → booking)
    const links: { from: number; to: number; value: number }[] = [];
    incomeGroups.forEach((ig, ii) => {
      bookingMethods.forEach((bm, bi) => {
        const count = travelers.filter(r => ig.filter(r) && r.flightBooking === bm.match).length;
        if (count > 0) links.push({ from: ii, to: 3 + bi, value: count });
      });
    });

    // links (booking → dest type)
    bookingMethods.forEach((bm, bi) => {
      destTypes.forEach((dt, di) => {
        const group = travelers.filter(r => r.flightBooking === bm.match);
        const count = group.filter(r => {
          if (dt.label === t('advanced.flowOther')) {
            return !(/greece|cyprus|budapest|prague|rome|italy|athens|thailand|dubai|india|usa|brazil/i.test(r.destination || ''));
          }
          return dt.match(r.destination);
        }).length;
        if (count > 0) links.push({ from: 3 + bi, to: 7 + di, value: count });
      });
    });

    return {
      columns: [
        { title: t('advanced.flowIncomeTitle'), nodes: incomeNodes },
        { title: t('advanced.flowBookingTitle'), nodes: bookingNodes },
        { title: t('advanced.flowDestTitle'), nodes: destNodes },
      ],
      links,
    };
  }, [travelers, t]);

  // ─── 6. Stacked: Booking Fragmentation by Age ─────────────────────
  const fragData = useMemo(() => {
    return AGE_GROUPS.map(ag => {
      const group = travelers.filter(r => r.ageGroup === ag);
      // Count unique booking platforms per person (flight + hotel)
      const counts = { one: 0, two: 0, three: 0 };
      group.forEach(r => {
        const platforms = new Set<string>();
        if (r.flightBooking) platforms.add(r.flightBooking);
        if (r.hotelBooking) platforms.add(r.hotelBooking);
        const n = platforms.size;
        if (n <= 1) counts.one++;
        else if (n === 2) counts.two++;
        else counts.three++;
      });
      return {
        name: td(ag),
        [t('advanced.frag1')]: counts.one,
        [t('advanced.frag2')]: counts.two,
        [t('advanced.frag3')]: counts.three,
      };
    });
  }, [travelers, t]);

  const frag1 = t('advanced.frag1');
  const frag2 = t('advanced.frag2');
  const frag3 = t('advanced.frag3');

  return (
    <div>
      <SectionHeader
        num={t('sections.advancedAnalysis.num')}
        label={t('sections.advancedAnalysis.label')}
        title={t('sections.advancedAnalysis.title')}
        subtitle={t('sections.advancedAnalysis.subtitle')}
      />

      <div className="grid-2">
        <Card icon="🔥" iconBg="var(--coral-light)" title={t('advanced.heatmapTitle')} filterKey="ageGroups">
          <Heatmap
            rows={heatmapData.rows}
            cols={heatmapData.cols}
            values={heatmapData.values}
            domain={[1, 5]}
          />
        </Card>
        <Card icon="🎯" iconBg="var(--green-light)" title={t('advanced.funnelTitle')}>
          <FunnelChart steps={funnelSteps} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🕸️" iconBg="var(--violet-light)" title={t('advanced.radarTitle')}>
          <RadarChartComponent
            data={radarData.chartData}
            series={radarData.series}
          />
        </Card>
        <Card icon="🫧" iconBg="var(--blue-light)" title={t('advanced.bubbleTitle')}>
          <BubbleChart
            data={bubbleData}
            xLabel={t('advanced.bubbleX')}
            yLabel={t('advanced.bubbleY')}
            xDomain={[15, 75]}
            yDomain={[30, 70]}
          />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🔀" iconBg="var(--teal-light)" title={t('advanced.flowTitle')} filterKey="income">
          <FlowDiagram
            columns={flowData.columns}
            links={flowData.links}
            height={300}
          />
        </Card>
        <Card icon="📊" iconBg="var(--rose-light)" title={t('advanced.fragTitle')} filterKey="ageGroups">
          <GroupedBarChart
            data={fragData}
            bars={[
              { dataKey: frag1, color: COLORS.blue, name: frag1 },
              { dataKey: frag2, color: COLORS.teal, name: frag2 },
              { dataKey: frag3, color: COLORS.coral, name: frag3 },
            ]}
            stacked
          />
        </Card>
      </div>
    </div>
  );
}
