import { useTranslation } from 'react-i18next';

type TabId = 'main' | 'deepDive' | 'nonTravelers';

interface TabNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const TABS: { id: TabId; key: string }[] = [
  { id: 'main', key: 'tabs.mainDashboard' },
  { id: 'deepDive', key: 'tabs.deepDive' },
  { id: 'nonTravelers', key: 'tabs.nonTravelers' },
];

export function TabNav({ activeTab, onChange }: TabNavProps) {
  const { t } = useTranslation();

  return (
    <div className="tab-nav">
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`tab-btn${activeTab === tab.id ? ' active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {t(tab.key)}
        </button>
      ))}
    </div>
  );
}
