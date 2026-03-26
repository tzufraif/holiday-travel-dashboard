import { useTranslation } from 'react-i18next';
import { SectionHeader } from '../layout/SectionHeader';

const VARIANTS = [
  '',
  'insight-coral',
  'insight-teal',
  'insight-violet',
  'insight-rose',
  '',
  'insight-coral',
  'insight-teal',
];

export function KeyFindings() {
  const { t } = useTranslation();
  const findings = t('findings', { returnObjects: true }) as { title: string; text: string }[];
  const icons = t('findingsIcons', { returnObjects: true }) as string[];

  return (
    <div>
      <SectionHeader num={t('sections.keyFindings.num')} label={t('sections.keyFindings.label')} title={t('sections.keyFindings.title')}
        subtitle={t('sections.keyFindings.subtitle')} />

      <div className="findings-grid">
        {findings.map((f, i) => (
          <div className={`insight-box ${VARIANTS[i] || ''}`} key={i}>
            <h4>{icons[i]} {f.title}</h4>
            <p dangerouslySetInnerHTML={{ __html: f.text }} />
          </div>
        ))}
      </div>
    </div>
  );
}
