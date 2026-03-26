import { useTranslation } from 'react-i18next';
import { LanguageToggle } from './LanguageToggle';

interface HeroProps {
  totalRespondents: number;
}

export function Hero({ totalRespondents }: HeroProps) {
  const { t } = useTranslation();
  return (
    <div className="hero">
      <div className="hero-inner">
        <LanguageToggle />
        <div className="hero-label">{t('hero.label')}</div>
        <h1>{t('hero.title1')}<br />{t('hero.title2')}</h1>
        <p>{t('hero.desc', { count: totalRespondents })}</p>
      </div>
    </div>
  );
}
