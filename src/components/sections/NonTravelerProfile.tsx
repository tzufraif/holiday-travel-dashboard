import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';
import { SectionHeader } from '../layout/SectionHeader';
import { Card } from '../cards/Card';
import { SimpleBarChart } from '../charts/SimpleBarChart';
import { DonutChart } from '../charts/DonutChart';
import { HorizontalBars } from '../charts/HorizontalBars';
import { GroupedBarChart } from '../charts/GroupedBarChart';
import { countByField, countByFieldOrdered, topN } from '../../utils/dataTransform';
import { COLORS, PALETTE, AGE_GROUPS, INCOME_LEVELS } from '../../utils/chartHelpers';
import { translateChartData, td } from '../../utils/i18nHelpers';

interface Props {
  data: SurveyRow[];
}

// ─── Persona Card (matches TargetPersonas style) ────────────────────────────

interface PersonaDef {
  nameKey: string;
  tagKey: string;
  whoKey: string;
  whyKey: string;
  statsKey: string;
  valsKey: string;
  avatarBg: string;
  avatarColor: string;
  statsColors: string[];
}

const PERSONA_DEFS: PersonaDef[] = [
  {
    nameKey: 'persona1Name', tagKey: 'persona1Tag', whoKey: 'persona1Who', whyKey: 'persona1Why',
    statsKey: 'persona1Stats', valsKey: 'persona1Vals',
    avatarBg: 'var(--blue-light)', avatarColor: 'var(--blue)',
    statsColors: ['var(--blue)', 'var(--coral)', 'var(--teal)', 'var(--violet)'],
  },
  {
    nameKey: 'persona2Name', tagKey: 'persona2Tag', whoKey: 'persona2Who', whyKey: 'persona2Why',
    statsKey: 'persona2Stats', valsKey: 'persona2Vals',
    avatarBg: 'var(--teal-light)', avatarColor: 'var(--teal)',
    statsColors: ['var(--blue)', 'var(--coral)', 'var(--rose)', 'var(--teal)'],
  },
  {
    nameKey: 'persona3Name', tagKey: 'persona3Tag', whoKey: 'persona3Who', whyKey: 'persona3Why',
    statsKey: 'persona3Stats', valsKey: 'persona3Vals',
    avatarBg: 'var(--coral-light)', avatarColor: 'var(--coral)',
    statsColors: ['var(--blue)', 'var(--coral)', 'var(--teal)', 'var(--violet)'],
  },
  {
    nameKey: 'persona4Name', tagKey: 'persona4Tag', whoKey: 'persona4Who', whyKey: 'persona4Why',
    statsKey: 'persona4Stats', valsKey: 'persona4Vals',
    avatarBg: 'var(--violet-light)', avatarColor: 'var(--violet)',
    statsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
  },
];

function NTPersonaCard({ def, index }: { def: PersonaDef; index: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const name = t(`nonTravelers.${def.nameKey}`);
  const tag = t(`nonTravelers.${def.tagKey}`);
  const who = t(`nonTravelers.${def.whoKey}`);
  const why = t(`nonTravelers.${def.whyKey}`);
  const statsLabels = t(`nonTravelers.${def.statsKey}`, { returnObjects: true }) as string[];
  const statsVals = t(`nonTravelers.${def.valsKey}`, { returnObjects: true }) as string[];

  return (
    <div className="persona-card">
      <div className="persona-head" onClick={() => setIsOpen(!isOpen)}>
        <div className="persona-avatar" style={{ background: def.avatarBg, color: def.avatarColor }}>
          {index + 1}
        </div>
        <div className="persona-info">
          <div className="persona-name">{name}</div>
          <div className="persona-tag">{tag}</div>
        </div>
        <span className={`persona-chevron ${isOpen ? 'open' : ''}`}>&#9654;</span>
      </div>
      <div className={`persona-body ${isOpen ? 'open' : ''}`}>
        <div className="persona-body-inner">
          <div className="persona-stats">
            {statsVals.map((val, i) => (
              <div className="persona-stat" key={i}>
                <div className="persona-stat-val" style={{ color: def.statsColors[i] }}>{val}</div>
                <div className="persona-stat-lbl">{statsLabels[i]}</div>
              </div>
            ))}
          </div>
          <div className="persona-divider" />
          <div className="persona-detail">
            <strong style={{ color: 'var(--ink)', fontSize: 13 }}>{t('personas.whoTheyAre')}</strong>{' '}
            <span dangerouslySetInnerHTML={{ __html: who }} />
            <br /><br />
            <strong style={{ color: 'var(--ink)', fontSize: 13 }}>
              {t('nonTravelers.whyNotTravel')}
            </strong>{' '}
            <span dangerouslySetInnerHTML={{ __html: why }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export function NonTravelerProfile({ data }: Props) {
  const { t } = useTranslation();

  const nonTravelers = useMemo(() => data.filter(r => !r.traveledAbroad), [data]);
  const travelers = useMemo(() => data.filter(r => r.traveledAbroad), [data]);

  // ═══ Overview stats ═══
  const overview = useMemo(() => {
    const n = nonTravelers.length;
    const total = data.length;
    const ages = nonTravelers.map(r => r.age).filter((v): v is number => v !== null);
    const avgAge = ages.length > 0 ? Math.round(ages.reduce((s, v) => s + v, 0) / ages.length) : 0;
    const femalePct = Math.round((nonTravelers.filter(r => r.gender === 'Female').length / n) * 100);
    const belowAvg = Math.round(
      (nonTravelers.filter(r => r.income === 'Well Below Average' || r.income === 'Slightly Below Average').length /
        nonTravelers.filter(r => r.income !== null).length) * 100
    );
    return { n, total, avgAge, femalePct, belowAvg };
  }, [nonTravelers, data]);

  // ═══ Demographics ═══
  const ageData = useMemo(() =>
    translateChartData(countByFieldOrdered(nonTravelers, 'ageGroup', AGE_GROUPS)),
  [nonTravelers, t]);

  const genderData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'gender')),
  [nonTravelers, t]);

  const incomeData = useMemo(() =>
    translateChartData(countByFieldOrdered(nonTravelers, 'income', INCOME_LEVELS)),
  [nonTravelers, t]);

  const EDUCATION_ORDER = ['Full HS', 'Post-HS', 'BA/BSc', 'MA+'] as const;
  const educationData = useMemo(() =>
    translateChartData(countByFieldOrdered(nonTravelers, 'education', EDUCATION_ORDER)),
  [nonTravelers, t]);

  const occupationData = useMemo(() =>
    translateChartData(topN(nonTravelers, 'occupation', 6)),
  [nonTravelers, t]);

  const maritalData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'maritalStatus').sort((a, b) => b.value - a.value)),
  [nonTravelers, t]);

  const religionData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'religion').sort((a, b) => b.value - a.value)),
  [nonTravelers, t]);

  const citiesData = useMemo(() =>
    topN(nonTravelers, 'cityHe', 10),
  [nonTravelers]);

  // ═══ Preferences ═══
  const FREQ_ORDER = ['< Once/yr', 'Once/yr', 'Twice/yr', '3 times/yr', '4+ times/yr'] as const;
  const freqData = useMemo(() =>
    translateChartData(countByFieldOrdered(nonTravelers, 'frequency', FREQ_ORDER)),
  [nonTravelers, t]);

  const companionData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'companion').sort((a, b) => b.value - a.value)),
  [nonTravelers, t]);

  const airportData = useMemo(() => {
    const counts: Record<string, number> = {};
    nonTravelers.forEach(r => {
      r.airportPreferred.forEach(a => { counts[a] = (counts[a] || 0) + 1; });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name: td(name), value }));
  }, [nonTravelers, t]);

  const flightBookingData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'flightBooking').sort((a, b) => b.value - a.value)),
  [nonTravelers, t]);

  const hotelBookingData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'hotelBooking').sort((a, b) => b.value - a.value)),
  [nonTravelers, t]);

  const dilemmaData = useMemo(() =>
    translateChartData(countByField(nonTravelers, 'dilemma').sort((a, b) => b.value - a.value)),
  [nonTravelers, t]);

  const oneStopAvg = useMemo(() => {
    const vals = nonTravelers.map(r => r.oneStopInterest).filter((v): v is number => v !== null);
    return vals.length > 0 ? Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 100) / 100 : 0;
  }, [nonTravelers]);

  // ═══ Comparison data ═══
  const tLabel = t('nonTravelers.travelers');
  const ntLabel = t('nonTravelers.nonTravelersLabel');

  const compIncome = useMemo(() => {
    return INCOME_LEVELS.map(inc => {
      const tCount = travelers.filter(r => r.income === inc).length;
      const ntCount = nonTravelers.filter(r => r.income === inc).length;
      const tTotal = travelers.filter(r => r.income !== null).length;
      const ntTotal = nonTravelers.filter(r => r.income !== null).length;
      return {
        name: td(inc.replace(' Average', '').replace('Slightly ', 'Sl. ')),
        [tLabel]: tTotal > 0 ? Math.round((tCount / tTotal) * 100) : 0,
        [ntLabel]: ntTotal > 0 ? Math.round((ntCount / ntTotal) * 100) : 0,
      };
    });
  }, [travelers, nonTravelers, t]);

  const compAge = useMemo(() => {
    return AGE_GROUPS.map(ag => {
      const tTotal = travelers.length;
      const ntTotal = nonTravelers.length;
      return {
        name: td(ag),
        [tLabel]: tTotal > 0 ? Math.round((travelers.filter(r => r.ageGroup === ag).length / tTotal) * 100) : 0,
        [ntLabel]: ntTotal > 0 ? Math.round((nonTravelers.filter(r => r.ageGroup === ag).length / ntTotal) * 100) : 0,
      };
    });
  }, [travelers, nonTravelers, t]);

  const compAirport = useMemo(() => {
    const airports = ['Ben Gurion (TLV)', 'Haifa', "Don't mind"];
    return airports.map(a => {
      return {
        name: td(a),
        [tLabel]: travelers.filter(r => r.airportPreferred.includes(a)).length,
        [ntLabel]: nonTravelers.filter(r => r.airportPreferred.includes(a)).length,
      };
    });
  }, [travelers, nonTravelers, t]);

  const compBooking = useMemo(() => {
    const methods = ['Airline Website', 'Comparison Sites', 'Travel Agency', 'Other'];
    return methods.map(m => {
      const tTotal = travelers.filter(r => r.flightBooking !== null).length;
      const ntTotal = nonTravelers.filter(r => r.flightBooking !== null).length;
      return {
        name: td(m),
        [tLabel]: tTotal > 0 ? Math.round((travelers.filter(r => r.flightBooking === m).length / tTotal) * 100) : 0,
        [ntLabel]: ntTotal > 0 ? Math.round((nonTravelers.filter(r => r.flightBooking === m).length / ntTotal) * 100) : 0,
      };
    });
  }, [travelers, nonTravelers, t]);

  const compCompanions = useMemo(() => {
    const companions = ['Couple', 'Family w/ kids', 'Friends', 'Solo', 'Other'];
    return companions.map(c => {
      const tTotal = travelers.filter(r => r.companion !== null).length;
      const ntTotal = nonTravelers.filter(r => r.companion !== null).length;
      return {
        name: td(c),
        [tLabel]: tTotal > 0 ? Math.round((travelers.filter(r => r.companion === c).length / tTotal) * 100) : 0,
        [ntLabel]: ntTotal > 0 ? Math.round((nonTravelers.filter(r => r.companion === c).length / ntTotal) * 100) : 0,
      };
    });
  }, [travelers, nonTravelers, t]);

  return (
    <div>
      {/* ═══ Section Header ═══ */}
      <SectionHeader
        num={t('nonTravelers.sectionNum')}
        label={t('nonTravelers.sectionLabel')}
        title={t('nonTravelers.sectionTitle')}
        subtitle={t('nonTravelers.sectionSubtitle')}
      />

      {/* ═══ Overview Strip ═══ */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 14, marginBottom: 28,
      }}>
        {[
          { val: overview.n, label: t('nonTravelers.count'), color: COLORS.rose },
          { val: `${Math.round((overview.n / overview.total) * 100)}%`, label: t('nonTravelers.pctOfTotal'), color: COLORS.coral },
          { val: overview.avgAge, label: t('nonTravelers.avgAge'), color: COLORS.blue },
          { val: `${overview.femalePct}%`, label: t('nonTravelers.female'), color: COLORS.violet },
          { val: `${overview.belowAvg}%`, label: t('nonTravelers.belowAvgIncome'), color: COLORS.slate },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-num" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ═══ Demographics ═══ */}
      <div className="grid-2">
        <Card icon="📊" iconBg="var(--blue-light)" title={t('nonTravelers.ageTitle')} filterKey="ageGroups">
          <SimpleBarChart data={ageData} color={COLORS.blue} height={240} />
        </Card>
        <Card icon="👥" iconBg="var(--violet-light)" title={t('nonTravelers.genderTitle')} filterKey="genders">
          <DonutChart data={genderData} colors={[COLORS.violet, COLORS.teal]} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="💰" iconBg="var(--coral-light)" title={t('nonTravelers.incomeTitle')} filterKey="income">
          <SimpleBarChart data={incomeData} colors={[COLORS.slate, '#6B7FA0', COLORS.blue + 'AA', COLORS.blue, COLORS.indigo]} height={240} />
        </Card>
        <Card icon="🎓" iconBg="var(--teal-light)" title={t('nonTravelers.educationTitle')} filterKey="education">
          <SimpleBarChart data={educationData} color={COLORS.teal} height={240} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="💼" iconBg="var(--green-light)" title={t('nonTravelers.occupationTitle')}>
          <HorizontalBars data={occupationData} color={COLORS.green} />
        </Card>
        <Card icon="💍" iconBg="var(--rose-light)" title={t('nonTravelers.maritalTitle')} filterKey="maritalStatus">
          <DonutChart data={maritalData} colors={[COLORS.rose, COLORS.blue, COLORS.coral, COLORS.slate]} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="🕌" iconBg="var(--blue-light)" title={t('nonTravelers.religionTitle')} filterKey="religion">
          <DonutChart data={religionData} colors={[COLORS.blue, COLORS.teal]} />
        </Card>
        <Card icon="🏙️" iconBg="var(--coral-light)" title={t('nonTravelers.citiesTitle')} filterKey="cities">
          <HorizontalBars data={citiesData} color={COLORS.coral} />
        </Card>
      </div>

      <div className="section-divider" />

      {/* ═══ Preferences & Behavior ═══ */}
      <div className="grid-2">
        <Card icon="📅" iconBg="var(--teal-light)" title={t('nonTravelers.freqTitle')} filterKey="frequency">
          <SimpleBarChart data={freqData} color={COLORS.teal} height={240} />
        </Card>
        <Card icon="👤" iconBg="var(--violet-light)" title={t('nonTravelers.companionsTitle')} filterKey="companions">
          <DonutChart data={companionData} colors={PALETTE} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="✈️" iconBg="var(--blue-light)" title={t('nonTravelers.airportTitle')}>
          <SimpleBarChart data={airportData} colors={[COLORS.blue, COLORS.teal, COLORS.slate, COLORS.coral]} height={240} />
        </Card>
        <Card icon="🔍" iconBg="var(--coral-light)" title={t('nonTravelers.dilemmaTitle')} filterKey="dilemma">
          <HorizontalBars data={dilemmaData} colors={PALETTE} />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="📋" iconBg="var(--green-light)" title={t('nonTravelers.bookingTitle')} filterKey="flightBooking">
          <DonutChart data={flightBookingData} colors={PALETTE} />
        </Card>
        <Card icon="🏨" iconBg="var(--rose-light)" title={t('nonTravelers.hotelBookingTitle')} filterKey="hotelBooking">
          <DonutChart data={hotelBookingData} colors={PALETTE} />
        </Card>
      </div>

      <Card icon="🎯" iconBg="var(--blue-light)" title={t('nonTravelers.oneStopTitle')}>
        <div style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 56, fontWeight: 700, color: COLORS.blue,
          }}>
            {oneStopAvg}
          </div>
          <div style={{ fontSize: 14, color: 'var(--ink-muted)', marginTop: 4 }}>
            {t('nonTravelers.oneStopAvg')} (1-5)
          </div>
        </div>
      </Card>

      <div className="section-divider" />

      {/* ═══ Personas ═══ */}
      <SectionHeader
        num="✦"
        label={t('nonTravelers.personasTitle')}
        title={t('nonTravelers.personasTitle')}
        subtitle={t('nonTravelers.personasSubtitle')}
      />

      {PERSONA_DEFS.map((def, i) => (
        <NTPersonaCard key={i} def={def} index={i} />
      ))}

      <div className="section-divider" />

      {/* ═══ Comparison Section ═══ */}
      <SectionHeader
        num="⇔"
        label={t('nonTravelers.compTitle')}
        title={t('nonTravelers.compTitle')}
        subtitle={t('nonTravelers.compSubtitle')}
      />

      <div className="grid-2">
        <Card icon="💰" iconBg="var(--coral-light)" title={t('nonTravelers.compIncomeTitle')}>
          <GroupedBarChart
            data={compIncome}
            bars={[
              { dataKey: tLabel, color: COLORS.blue, name: tLabel },
              { dataKey: ntLabel, color: COLORS.coral, name: ntLabel },
            ]}
          />
        </Card>
        <Card icon="📊" iconBg="var(--blue-light)" title={t('nonTravelers.compAgeTitle')}>
          <GroupedBarChart
            data={compAge}
            bars={[
              { dataKey: tLabel, color: COLORS.blue, name: tLabel },
              { dataKey: ntLabel, color: COLORS.coral, name: ntLabel },
            ]}
          />
        </Card>
      </div>

      <div className="grid-2">
        <Card icon="✈️" iconBg="var(--teal-light)" title={t('nonTravelers.compAirportTitle')}>
          <GroupedBarChart
            data={compAirport}
            bars={[
              { dataKey: tLabel, color: COLORS.blue, name: tLabel },
              { dataKey: ntLabel, color: COLORS.coral, name: ntLabel },
            ]}
          />
        </Card>
        <Card icon="📋" iconBg="var(--violet-light)" title={t('nonTravelers.compBookingTitle')}>
          <GroupedBarChart
            data={compBooking}
            bars={[
              { dataKey: tLabel, color: COLORS.blue, name: tLabel },
              { dataKey: ntLabel, color: COLORS.coral, name: ntLabel },
            ]}
          />
        </Card>
      </div>

      <Card icon="👥" iconBg="var(--rose-light)" title={t('nonTravelers.compCompanionsTitle')}>
        <GroupedBarChart
          data={compCompanions}
          bars={[
            { dataKey: tLabel, color: COLORS.blue, name: tLabel },
            { dataKey: ntLabel, color: COLORS.coral, name: ntLabel },
          ]}
          height={280}
        />
      </Card>
    </div>
  );
}
