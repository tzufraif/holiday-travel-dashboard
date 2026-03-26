import { useTranslation } from 'react-i18next';
import type { SurveyRow } from '../../data/types';

interface StatsStripProps {
  data: SurveyRow[];
  totalCount: number;
}

export function StatsStrip({ data, totalCount }: StatsStripProps) {
  const { t } = useTranslation();
  const filtered = data.length;
  const isFiltered = filtered !== totalCount;
  const travelers = data.filter(r => r.traveledAbroad);
  const travelPct = filtered > 0 ? ((travelers.length / filtered) * 100).toFixed(1) : '0';

  const ages = data.map(r => r.age).filter((a): a is number => a !== null);
  const avgAge = ages.length > 0 ? (ages.reduce((s, a) => s + a, 0) / ages.length).toFixed(1) : '0';

  const femalePct = filtered > 0
    ? ((data.filter(r => r.gender === 'Female').length / filtered) * 100).toFixed(1)
    : '0';

  const marriedPct = filtered > 0
    ? ((data.filter(r => r.maritalStatus === 'Married').length / filtered) * 100).toFixed(1)
    : '0';

  const withPref = travelers.filter(r => r.airportPreferred.length > 0);
  const haifaPref = withPref.filter(r => r.airportPreferred.includes('Haifa'));
  const haifaPct = withPref.length > 0
    ? Math.round((haifaPref.length / withPref.length) * 100)
    : 0;

  const respondentLabel = isFiltered
    ? t('stats.respondentsFiltered', { filtered, total: totalCount })
    : t('stats.respondents');

  const stats = [
    { value: isFiltered ? filtered.toString() : totalCount.toString(), label: respondentLabel, color: 'var(--blue)' },
    { value: `${travelPct}%`, label: t('stats.traveledAbroad'), color: 'var(--teal)' },
    { value: avgAge, label: t('stats.averageAge'), color: 'var(--coral)' },
    { value: `${femalePct}%`, label: t('stats.female'), color: 'var(--violet)' },
    { value: `${marriedPct}%`, label: t('stats.married'), color: 'var(--rose)' },
    { value: `${haifaPct}%`, label: t('stats.preferHaifa'), color: 'var(--green)' },
  ];

  return (
    <div className="stats-strip">
      {stats.map(s => (
        <div className="stat-card" key={s.label}>
          <div className="stat-num" style={{ color: s.color }}>{s.value}</div>
          <div className="stat-label">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
