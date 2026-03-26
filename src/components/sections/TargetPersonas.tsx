import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionHeader } from '../layout/SectionHeader';

interface PersonaStaticData {
  score: number;
  scoreColor: string;
  avatarBg: string;
  avatarColor: string;
  statsValues: string[];
  statsColors: string[];
  barsValues: number[];
  barsColors: string[];
  unlockBg: string;
  unlockColor: string;
}

const PERSONA_STATIC: PersonaStaticData[] = [
  {
    score: 92, scoreColor: 'var(--green)',
    avatarBg: 'var(--blue-light)', avatarColor: 'var(--blue)',
    statsValues: ['67%', '58%', '44', 'n=46'],
    statsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    barsValues: [67, 58, 17],
    barsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)'],
    unlockBg: 'var(--green-light)', unlockColor: '#166534',
  },
  {
    score: 85, scoreColor: 'var(--green)',
    avatarBg: 'var(--teal-light)', avatarColor: 'var(--teal)',
    statsValues: ['53%', '22%', '27%', 'n=118'],
    statsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    barsValues: [53, 49, 22, 27],
    barsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    unlockBg: 'var(--teal-light)', unlockColor: '#134E4A',
  },
  {
    score: 78, scoreColor: 'var(--amber)',
    avatarBg: 'var(--coral-light)', avatarColor: 'var(--coral)',
    statsValues: ['47%', '3.75', '30%', 'n=76'],
    statsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    barsValues: [47, 61, 13],
    barsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)'],
    unlockBg: 'var(--coral-light)', unlockColor: '#9A3412',
  },
  {
    score: 71, scoreColor: 'var(--amber)',
    avatarBg: 'var(--violet-light)', avatarColor: 'var(--violet)',
    statsValues: ['36%', '57%', '38%', 'n=143'],
    statsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    barsValues: [36, 57, 33],
    barsColors: ['var(--blue)', 'var(--teal)', 'var(--violet)'],
    unlockBg: 'var(--violet-light)', unlockColor: '#5B21B6',
  },
  {
    score: 74, scoreColor: 'var(--amber)',
    avatarBg: 'var(--rose-light)', avatarColor: 'var(--rose)',
    statsValues: ['3.81', '28%', '29%', 'n=68'],
    statsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    barsValues: [26, 62, 28, 29],
    barsColors: ['var(--blue)', 'var(--teal)', 'var(--coral)', 'var(--violet)'],
    unlockBg: 'var(--rose-light)', unlockColor: '#9F1239',
  },
];

function PersonaCard({ index, staticData }: { index: number; staticData: PersonaStaticData }) {
  const [isOpen, setIsOpen] = useState(false);
  const { t } = useTranslation();

  const item = (t('personas.items', { returnObjects: true }) as Array<{
    name: string; tag: string; statsLabels: string[]; barsLabels: string[];
    whoTheyAre: string; whyBuy: string; destinations: string[]; unlockText: string;
  }>)[index];

  return (
    <div className="persona-card">
      <div className="persona-head" onClick={() => setIsOpen(!isOpen)}>
        <div className="persona-avatar" style={{ background: staticData.avatarBg, color: staticData.avatarColor }}>
          {index + 1}
        </div>
        <div className="persona-info">
          <div className="persona-name">{item.name}</div>
          <div className="persona-tag">{item.tag}</div>
        </div>
        <div className="persona-score-wrap">
          <div className="persona-score" style={{ color: staticData.scoreColor }}>{staticData.score}</div>
          <div className="persona-score-label">{t('personas.bundleScore')}</div>
        </div>
        <span className={`persona-chevron ${isOpen ? 'open' : ''}`}>&#9654;</span>
      </div>
      <div className={`persona-body ${isOpen ? 'open' : ''}`}>
        <div className="persona-body-inner">
          <div className="persona-stats">
            {staticData.statsValues.map((val, i) => (
              <div className="persona-stat" key={i}>
                <div className="persona-stat-val" style={{ color: staticData.statsColors[i] }}>{val}</div>
                <div className="persona-stat-lbl">{item.statsLabels[i]}</div>
              </div>
            ))}
          </div>
          <div>
            {staticData.barsValues.map((val, i) => (
              <div className="persona-bar-row" key={i}>
                <span className="persona-bar-lbl">{item.barsLabels[i]}</span>
                <div className="persona-bar-track">
                  <div className="persona-bar-fill" style={{ width: `${val}%`, background: staticData.barsColors[i] }} />
                </div>
                <span className="persona-bar-val">{val}%</span>
              </div>
            ))}
          </div>
          <div className="persona-divider" />
          <div className="persona-detail">
            <strong>{t('personas.whoTheyAre')}</strong> <span dangerouslySetInnerHTML={{ __html: item.whoTheyAre }} />
            <br /><br />
            <strong>{t('personas.whyBuy')}</strong> <span dangerouslySetInnerHTML={{ __html: item.whyBuy }} />
          </div>
          <div className="persona-pills">
            {item.destinations.map(d => (
              <span className="persona-pill" key={d}>{d}</span>
            ))}
          </div>
          <div className="persona-unlock" style={{ background: staticData.unlockBg, color: staticData.unlockColor }}>
            <strong>{t('personas.unlockLever')}</strong> {item.unlockText}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TargetPersonas() {
  const { t } = useTranslation();

  return (
    <div>
      <SectionHeader num={t('sections.targetPersonas.num')} label={t('sections.targetPersonas.label')}
        title={t('sections.targetPersonas.title')}
        subtitle={t('sections.targetPersonas.subtitle')} />

      {PERSONA_STATIC.map((p, i) => (
        <PersonaCard key={i} index={i} staticData={p} />
      ))}
    </div>
  );
}
