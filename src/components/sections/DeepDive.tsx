import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { DonutChart } from '../charts/DonutChart';
import { percentByGroup } from '../../utils/dataTransform';
import { COLORS, AGE_GROUPS, INCOME_LEVELS } from '../../utils/chartHelpers';
import { td, translateChartData } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

// City definitions for regional lines
const FIRST_LINE_CITIES = ['חיפה', 'קרית מוצקין', 'קרית אתא', 'קרית ביאליק', 'קרית ים', 'טירת הכרמל', 'נשר', 'קרית טבעון'];
const SECOND_LINE_CITIES = ['עפולה', 'חדרה', 'יקנעם עילית', 'מגדל העמק', 'נוף הגליל (נצרת עלית)', 'כרמיאל', 'חריש', 'אור עקיבא', 'פרדס חנה-כרכור', 'רמת ישי'];

// Destination matching helpers (Hebrew free-text)
const matchGreece = (d: string | null) => d ? /יוון|אתונה|מיקונוס|סנטוריני|רודוס|כרתים|greece|athens/i.test(d) : false;
const matchCyprus = (d: string | null) => d ? /קפריסין|קיפר|פאפוס|לרנקה|לימסול|cyprus/i.test(d) : false;
const matchBulgaria = (d: string | null) => d ? /בולגריה|סופיה|ורנה|bulgaria/i.test(d) : false;

export function DeepDive({ data }: Props) {
  const { t } = useTranslation();
  const travelers = useMemo(() => data.filter(r => r.traveledAbroad), [data]);

  // ═══ 1. Young Adults 25-45 by Region ═══
  const youngByRegion = useMemo(() => {
    const young = travelers.filter(r => r.age !== null && r.age >= 25 && r.age <= 45);
    const firstLine = young.filter(r => r.cityHe && FIRST_LINE_CITIES.includes(r.cityHe));
    const secondLine = young.filter(r => r.cityHe && SECOND_LINE_CITIES.includes(r.cityHe));

    const fl = t('deepDive.firstLine');
    const sl = t('deepDive.secondLine');

    // Airport preference
    const countPref = (rows: SurveyRow[], airport: string) =>
      rows.filter(r => r.airportPreferred.includes(airport)).length;

    const bgLabel = t('chartLabels.preferBenGurion');
    const hLabel = t('chartLabels.preferHaifa');
    const airportData = [
      { name: fl, [bgLabel]: countPref(firstLine, 'Ben Gurion (TLV)'), [hLabel]: countPref(firstLine, 'Haifa') },
      { name: sl, [bgLabel]: countPref(secondLine, 'Ben Gurion (TLV)'), [hLabel]: countPref(secondLine, 'Haifa') },
    ];

    // Booking method
    const airlineLabel = t('chartLabels.airlineSite');
    const compLabel = t('chartLabels.comparison');
    const agencyLabel = t('chartLabels.travelAgency');
    const bookingData = [
      {
        name: fl,
        [airlineLabel]: firstLine.filter(r => r.flightBooking === 'Airline Website').length,
        [compLabel]: firstLine.filter(r => r.flightBooking === 'Comparison Sites').length,
        [agencyLabel]: firstLine.filter(r => r.flightBooking === 'Travel Agency').length,
      },
      {
        name: sl,
        [airlineLabel]: secondLine.filter(r => r.flightBooking === 'Airline Website').length,
        [compLabel]: secondLine.filter(r => r.flightBooking === 'Comparison Sites').length,
        [agencyLabel]: secondLine.filter(r => r.flightBooking === 'Travel Agency').length,
      },
    ];

    return { airportData, bookingData, bgLabel, hLabel, airlineLabel, compLabel, agencyLabel, firstLineN: firstLine.length, secondLineN: secondLine.length };
  }, [travelers, t]);

  // ═══ 2. Peak Months: Where Do They Fly? ═══
  const peakMonths = useMemo(() => {
    const janFeb = travelers.filter(r => r.travelMonth === 'Jan-Feb');
    const sepOct = travelers.filter(r => r.travelMonth === 'Sep-Oct');

    // Count destinations for each peak season
    const countDest = (rows: SurveyRow[]) => {
      const counts: Record<string, number> = {};
      rows.forEach(r => {
        if (!r.destination) return;
        const d = r.destination;
        // Normalize to broad categories
        if (matchGreece(d)) counts['Greece'] = (counts['Greece'] || 0) + 1;
        else if (matchCyprus(d)) counts['Cyprus'] = (counts['Cyprus'] || 0) + 1;
        else if (matchBulgaria(d)) counts['Bulgaria'] = (counts['Bulgaria'] || 0) + 1;
        else if (/בודפ[שס]ט|budapest/i.test(d)) counts['Budapest'] = (counts['Budapest'] || 0) + 1;
        else if (/רומניה|romania/i.test(d)) counts['Romania'] = (counts['Romania'] || 0) + 1;
        else if (/תאילנד|thailand/i.test(d)) counts['Thailand'] = (counts['Thailand'] || 0) + 1;
        else if (/איטליה|רומא|מילאנו|italy|rome|milan/i.test(d)) counts['Italy'] = (counts['Italy'] || 0) + 1;
        else if (/פראג|prague/i.test(d)) counts['Prague'] = (counts['Prague'] || 0) + 1;
        else if (/דובאי|dubai/i.test(d)) counts['Dubai'] = (counts['Dubai'] || 0) + 1;
        else if (/ספרד|ברצלונה|מדריד|spain|barcelona/i.test(d)) counts['Spain'] = (counts['Spain'] || 0) + 1;
        else counts['Other'] = (counts['Other'] || 0) + 1;
      });
      return counts;
    };

    const jfCounts = countDest(janFeb);
    const soCounts = countDest(sepOct);

    // Merge all destination keys
    const allDests = [...new Set([...Object.keys(jfCounts), ...Object.keys(soCounts)])].filter(d => d !== 'Other');
    allDests.sort((a, b) => ((jfCounts[b] || 0) + (soCounts[b] || 0)) - ((jfCounts[a] || 0) + (soCounts[a] || 0)));
    const topDests = allDests.slice(0, 8);

    const jfLabel = t('deepDive.janFeb');
    const soLabel = t('deepDive.sepOct');

    const chartData = topDests.map(d => ({
      name: d,
      [jfLabel]: jfCounts[d] || 0,
      [soLabel]: soCounts[d] || 0,
    }));

    return { chartData, jfLabel, soLabel };
  }, [travelers, t]);

  // ═══ 3. Greece / Cyprus / Bulgaria Deep Dive ═══
  const destDive = useMemo(() => {
    const destinations = [
      { label: t('deepDive.greece'), match: matchGreece },
      { label: t('deepDive.cyprus'), match: matchCyprus },
      { label: t('deepDive.bulgaria'), match: matchBulgaria },
    ];

    return destinations.map(dest => {
      const group = travelers.filter(r => dest.match(r.destination));
      const n = group.length;

      // Age profile
      const ageProfile = AGE_GROUPS.map(ag =>
        group.filter(r => r.ageGroup === ag).length
      );
      const topAge = AGE_GROUPS[ageProfile.indexOf(Math.max(...ageProfile))];

      // Companions breakdown
      const companions: Record<string, number> = {};
      group.forEach(r => {
        if (r.companion) companions[r.companion] = (companions[r.companion] || 0) + 1;
      });
      const topCompanion = Object.entries(companions).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

      // Booking method
      const bookingMethods: Record<string, number> = {};
      group.forEach(r => {
        if (r.flightBooking) bookingMethods[r.flightBooking] = (bookingMethods[r.flightBooking] || 0) + 1;
      });
      const topBooking = Object.entries(bookingMethods).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

      // Average income distribution
      const avgAge = n > 0 ? Math.round(group.reduce((s, r) => s + (r.age || 0), 0) / n) : 0;

      return {
        label: dest.label,
        count: n,
        avgAge,
        topAge,
        topCompanion: td(topCompanion),
        topBooking: td(topBooking),
        companionData: Object.entries(companions).map(([name, value]) => ({ name: td(name), value })),
      };
    });
  }, [travelers, t]);

  // ═══ 4. Agent Gap: Flight vs Hotel ═══
  const agentGap = useMemo(() => {
    const flightAgent = travelers.filter(r => r.flightBooking === 'Travel Agency');
    const hotelAgent = travelers.filter(r => r.hotelBooking === 'Travel Agency');
    const both = travelers.filter(r => r.flightBooking === 'Travel Agency' && r.hotelBooking === 'Travel Agency');
    const neither = travelers.filter(r => r.flightBooking !== 'Travel Agency' && r.hotelBooking !== 'Travel Agency');

    const donutData = [
      { name: t('deepDive.flightViaAgent'), value: flightAgent.length - both.length },
      { name: t('deepDive.hotelViaAgent'), value: hotelAgent.length - both.length },
      { name: t('deepDive.bothViaAgent'), value: both.length },
      { name: t('deepDive.neitherViaAgent'), value: neither.length },
    ];

    const faLabel = t('deepDive.flightAgent');
    const haLabel = t('deepDive.hotelAgent');

    const byAge = AGE_GROUPS.map(ag => {
      const group = travelers.filter(r => r.ageGroup === ag);
      return {
        name: td(ag),
        [faLabel]: group.filter(r => r.flightBooking === 'Travel Agency').length,
        [haLabel]: group.filter(r => r.hotelBooking === 'Travel Agency').length,
      };
    });

    return { donutData, byAge, faLabel, haLabel };
  }, [travelers, t]);

  // ═══ 5. Hotel Dilemma Profile ═══
  const hotelDilemma = useMemo(() => {
    const dilemmaByAge = translateChartData(percentByGroup(
      travelers,
      'ageGroup',
      r => r.dilemma === 'Choosing Hotel',
      AGE_GROUPS
    ));

    const dilemmaByIncome = translateChartData(percentByGroup(
      travelers,
      'income',
      r => r.dilemma === 'Choosing Hotel',
      INCOME_LEVELS
    ));

    return { dilemmaByAge, dilemmaByIncome };
  }, [travelers, t]);

  // ═══ 6. Companions by Age with Solo ═══
  const companionsFull = useMemo(() => {
    const soloLabel = t('deepDive.solo');
    const coupleLabel = t('deepDive.couple');
    const familyLabel = t('deepDive.family');
    const friendsLabel = t('deepDive.friends');
    const otherLabel = t('deepDive.other');

    const chartData = AGE_GROUPS.map(ag => {
      const group = travelers.filter(r => r.ageGroup === ag);
      return {
        name: td(ag),
        [coupleLabel]: group.filter(r => r.companion === 'Couple').length,
        [familyLabel]: group.filter(r => r.companion === 'Family w/ kids').length,
        [friendsLabel]: group.filter(r => r.companion === 'Friends').length,
        [soloLabel]: group.filter(r => r.companion === 'Solo').length,
        [otherLabel]: group.filter(r => r.companion === 'Other').length,
      };
    });

    return { chartData, soloLabel, coupleLabel, familyLabel, friendsLabel, otherLabel };
  }, [travelers, t]);

  // ═══ 7. Destinations by All Income Levels ═══
  const destAllIncome = useMemo(() => {
    const topDests = ['Greece', 'Cyprus', 'Budapest', 'Romania', 'Thailand', 'Italy', 'Prague', 'Dubai'];

    const matchDest = (d: string | null, target: string): boolean => {
      if (!d) return false;
      const map: Record<string, RegExp> = {
        Greece: /יוון|אתונה|מיקונוס|סנטוריני|רודוס|כרתים|greece|athens/i,
        Cyprus: /קפריסין|קיפר|פאפוס|לרנקה|לימסול|cyprus/i,
        Budapest: /בודפ[שס]ט|budapest/i,
        Romania: /רומניה|romania/i,
        Thailand: /תאילנד|thailand/i,
        Italy: /איטליה|רומא|מילאנו|italy|rome|milan/i,
        Prague: /פראג|prague/i,
        Dubai: /דובאי|dubai/i,
      };
      return map[target]?.test(d) ?? false;
    };

    const incomeLabels = INCOME_LEVELS.map(inc =>
      td(inc.replace(' Average', '').replace('Slightly ', 'Sl. '))
    );

    const chartData = topDests.map(dest => {
      const row: Record<string, string | number> = { name: dest };
      INCOME_LEVELS.forEach((inc, i) => {
        const group = travelers.filter(r => r.income === inc);
        row[incomeLabels[i]] = group.filter(r => matchDest(r.destination, dest)).length;
      });
      return row;
    });

    const bars = INCOME_LEVELS.map((_, i) => ({
      dataKey: incomeLabels[i],
      color: [COLORS.slate, '#6B7FA0', COLORS.blue + 'AA', COLORS.blue, COLORS.indigo][i],
      name: incomeLabels[i],
    }));

    return { chartData, bars };
  }, [travelers, t]);

  return (
    <div>
      <SectionHeader
        num={t('deepDive.sectionNum')}
        label={t('deepDive.sectionLabel')}
        title={t('deepDive.sectionTitle')}
        subtitle={t('deepDive.sectionSubtitle')}
      />

      {/* ─── 1. Young Adults by Region ─── */}
      <div className="grid-2">
        <Card
          icon="🗺️"
          iconBg="var(--blue-light)"
          title={t('deepDive.regionAirportTitle')}
          filterKey="cities"
          note={`${t('deepDive.firstLine')}: n=${youngByRegion.firstLineN} · ${t('deepDive.secondLine')}: n=${youngByRegion.secondLineN}`}
        >
          <GroupedBarChart
            data={youngByRegion.airportData}
            bars={[
              { dataKey: youngByRegion.bgLabel, color: COLORS.blue, name: youngByRegion.bgLabel },
              { dataKey: youngByRegion.hLabel, color: COLORS.teal, name: youngByRegion.hLabel },
            ]}
          />
        </Card>
        <Card
          icon="📋"
          iconBg="var(--teal-light)"
          title={t('deepDive.regionBookingTitle')}
          filterKey="flightBooking"
        >
          <GroupedBarChart
            data={youngByRegion.bookingData}
            bars={[
              { dataKey: youngByRegion.airlineLabel, color: COLORS.blue, name: youngByRegion.airlineLabel },
              { dataKey: youngByRegion.compLabel, color: COLORS.teal, name: youngByRegion.compLabel },
              { dataKey: youngByRegion.agencyLabel, color: COLORS.coral, name: youngByRegion.agencyLabel },
            ]}
          />
        </Card>
      </div>

      {/* ─── 2. Peak Months Destinations ─── */}
      <Card
        icon="📅"
        iconBg="var(--coral-light)"
        title={t('deepDive.peakTitle')}
        note={t('deepDive.peakNote')}
        filterKey="travelMonth"
      >
        <GroupedBarChart
          data={peakMonths.chartData}
          bars={[
            { dataKey: peakMonths.jfLabel, color: COLORS.blue, name: peakMonths.jfLabel },
            { dataKey: peakMonths.soLabel, color: COLORS.coral, name: peakMonths.soLabel },
          ]}
          height={280}
        />
      </Card>
      <div style={{ marginBottom: 20 }} />

      {/* ─── 3. Greece / Cyprus / Bulgaria Deep Dive ─── */}
      <div className="grid-2">
        <Card
          icon="🏛️"
          iconBg="var(--violet-light)"
          title={t('deepDive.destDiveTitle')}
          note={t('deepDive.destDiveNote')}
        >
          <table className="dest-dive-table">
            <thead>
              <tr>
                <th>{t('chartLabels.destination')}</th>
                <th>{t('deepDive.destCount')}</th>
                <th style={{ textAlign: 'center' }}>{t('deepDive.destAgeProfile')}</th>
                <th>{t('deepDive.destCompanions')}</th>
                <th>{t('deepDive.destBooking')}</th>
              </tr>
            </thead>
            <tbody>
              {destDive.map(dest => (
                <tr key={dest.label}>
                  <td className="dest-name">{dest.label}</td>
                  <td className="dest-count">{dest.count}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontWeight: 600 }}>~{dest.avgAge}</span>
                    <br />
                    <span style={{ fontSize: 11, color: 'var(--ink-muted)' }}>
                      {t('deepDive.destAgeProfile')}: {dest.topAge}
                    </span>
                  </td>
                  <td>{dest.topCompanion}</td>
                  <td>{dest.topBooking}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card
          icon="🥧"
          iconBg="var(--green-light)"
          title={`${t('deepDive.destCompanions')} — ${t('deepDive.greece')}`}
        >
          {destDive[0].companionData.length > 0 ? (
            <DonutChart
              data={destDive[0].companionData}
              height={240}
            />
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 40 }}>No data</div>
          )}
        </Card>
      </div>

      {/* ─── 4. Agent Gap ─── */}
      <div className="grid-2">
        <Card
          icon="🏢"
          iconBg="var(--rose-light)"
          title={t('deepDive.agentGapTitle')}
          note={t('deepDive.agentGapNote')}
        >
          <DonutChart
            data={agentGap.donutData}
            colors={[COLORS.blue, COLORS.coral, COLORS.violet, COLORS.slate]}
            height={240}
          />
        </Card>
        <Card
          icon="📊"
          iconBg="var(--amber-light, var(--coral-light))"
          title={t('deepDive.agentByAge')}
          filterKey="ageGroups"
        >
          <GroupedBarChart
            data={agentGap.byAge}
            bars={[
              { dataKey: agentGap.faLabel, color: COLORS.blue, name: agentGap.faLabel },
              { dataKey: agentGap.haLabel, color: COLORS.coral, name: agentGap.haLabel },
            ]}
          />
        </Card>
      </div>

      {/* ─── 5. Hotel Dilemma Profile ─── */}
      <div className="grid-2">
        <Card
          icon="🏨"
          iconBg="var(--blue-light)"
          title={t('deepDive.dilemmaByAge')}
          filterKey="ageGroups"
        >
          <SimpleBarChart
            data={hotelDilemma.dilemmaByAge}
            color={COLORS.rose}
            height={260}
            formatValue={v => `${v}%`}
            yDomain={[0, 50]}
          />
        </Card>
        <Card
          icon="💰"
          iconBg="var(--green-light)"
          title={t('deepDive.dilemmaByIncome')}
          filterKey="income"
        >
          <SimpleBarChart
            data={hotelDilemma.dilemmaByIncome}
            color={COLORS.violet}
            height={260}
            formatValue={v => `${v}%`}
            yDomain={[0, 50]}
          />
        </Card>
      </div>

      {/* ─── 6. Companions by Age with Solo ─── */}
      <Card
        icon="👤"
        iconBg="var(--teal-light)"
        title={t('deepDive.companionsSoloTitle')}
        note={t('deepDive.companionsSoloNote')}
        filterKey="companions"
      >
        <GroupedBarChart
          data={companionsFull.chartData}
          bars={[
            { dataKey: companionsFull.coupleLabel, color: COLORS.rose, name: companionsFull.coupleLabel },
            { dataKey: companionsFull.familyLabel, color: COLORS.blue, name: companionsFull.familyLabel },
            { dataKey: companionsFull.friendsLabel, color: COLORS.teal, name: companionsFull.friendsLabel },
            { dataKey: companionsFull.soloLabel, color: COLORS.amber, name: companionsFull.soloLabel },
            { dataKey: companionsFull.otherLabel, color: COLORS.slate, name: companionsFull.otherLabel },
          ]}
          stacked
          height={300}
        />
      </Card>
      <div style={{ marginBottom: 20 }} />

      {/* ─── 7. Destinations by All Income Levels ─── */}
      <Card
        icon="🌍"
        iconBg="var(--indigo-light, var(--violet-light))"
        title={t('deepDive.destAllIncomeTitle')}
        note={t('deepDive.destAllIncomeNote')}
        filterKey="income"
      >
        <GroupedBarChart
          data={destAllIncome.chartData}
          bars={destAllIncome.bars}
          height={320}
        />
      </Card>
    </div>
  );
}
