import { useTranslation } from 'react-i18next';

export function LanguageToggle() {
  const { i18n, t } = useTranslation();

  const toggle = () => {
    i18n.changeLanguage(i18n.language === 'he' ? 'en' : 'he');
  };

  return (
    <button
      onClick={toggle}
      style={{
        position: 'absolute',
        top: 20,
        insetInlineEnd: 20,
        padding: '8px 16px',
        borderRadius: 8,
        border: '1px solid rgba(255,255,255,0.25)',
        background: 'rgba(255,255,255,0.1)',
        backdropFilter: 'blur(8px)',
        color: 'white',
        fontSize: 13,
        fontWeight: 600,
        fontFamily: i18n.language === 'he' ? "'DM Sans', sans-serif" : "'Heebo', 'DM Sans', sans-serif",
        cursor: 'pointer',
        transition: 'all 0.2s',
        zIndex: 10,
        letterSpacing: 0.3,
      }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
    >
      {t('langLabel')}
    </button>
  );
}
