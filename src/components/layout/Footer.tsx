import { useTranslation } from 'react-i18next';

export function Footer({ totalRespondents }: { totalRespondents: number }) {
  const { t } = useTranslation();
  return (
    <div className="footer">
      {t('footer', { count: totalRespondents })}
    </div>
  );
}
