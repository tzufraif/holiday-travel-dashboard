import { useTranslation } from 'react-i18next';
import { useFilterStore } from '../../store/filterStore';

/* ------------------------------------------------------------------ */
/*  Travel toggle (All / Travelers / Non-travelers)                    */
/* ------------------------------------------------------------------ */
function TravelToggle({ value, onChange }: { value: boolean | null; onChange: (v: boolean | null) => void }) {
  const { t } = useTranslation();
  const opts: { label: string; val: boolean | null }[] = [
    { label: t('filter.all'), val: null },
    { label: t('filter.travelers'), val: true },
    { label: t('filter.nonTravelers'), val: false },
  ];
  return (
    <div style={{
      display: 'flex', gap: 2, background: 'var(--sand)', borderRadius: 8, padding: 2,
    }}>
      {opts.map(o => (
        <button
          key={o.label}
          onClick={() => onChange(o.val)}
          style={{
            padding: '6px 14px', borderRadius: 6, border: 'none',
            background: value === o.val ? 'var(--card-bg)' : 'transparent',
            boxShadow: value === o.val ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
            color: value === o.val ? 'var(--ink)' : 'var(--ink-muted)',
            fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
            cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Removable chip for an active filter                                */
/* ------------------------------------------------------------------ */
const FILTER_KEYS = [
  'ageGroups', 'genders', 'income', 'education', 'maritalStatus', 'religion',
  'cities', 'companions', 'frequency', 'travelMonth', 'duration', 'destination',
  'flightBooking', 'hotelBooking', 'dilemma', 'decisionMaker',
] as const;

const CHIP_COLORS: Record<string, string> = {
  ageGroups:     'var(--blue)',
  genders:       'var(--violet)',
  income:        'var(--coral)',
  education:     'var(--teal)',
  maritalStatus: 'var(--rose)',
  religion:      'var(--blue)',
  cities:        'var(--green)',
  companions:    'var(--amber)',
  frequency:     'var(--blue)',
  travelMonth:   'var(--coral)',
  duration:      'var(--violet)',
  destination:   'var(--teal)',
  flightBooking: 'var(--teal)',
  hotelBooking:  'var(--coral)',
  dilemma:       'var(--green)',
  decisionMaker: 'var(--blue)',
};

function FilterChip({ filterKey, values, onRemove }: { filterKey: string; values: string[]; onRemove: () => void }) {
  const { t } = useTranslation();
  const color = CHIP_COLORS[filterKey] || 'var(--blue)';
  const label = t(`filter.chipLabels.${filterKey}`);
  const display = values.length <= 2 ? values.join(', ') : `${values.length} ${t('filter.selected', { count: values.length, total: values.length }).split(' ')[0]}`;

  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '5px 10px 5px 12px', borderRadius: 20,
      background: color + '12',
      border: `1.5px solid ${color}30`,
      fontSize: 11, fontWeight: 600, color: color,
      whiteSpace: 'nowrap',
    }}>
      {label}: {display}
      <button
        onClick={(e) => { e.stopPropagation(); onRemove(); }}
        style={{
          width: 16, height: 16, borderRadius: '50%',
          border: 'none', background: color + '22',
          color: color, fontSize: 10, lineHeight: '16px',
          cursor: 'pointer', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          padding: 0,
        }}
      >
        ✕
      </button>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  FilterBar                                                          */
/* ------------------------------------------------------------------ */
export function FilterBar({ filteredCount, totalCount }: { filteredCount: number; totalCount: number }) {
  const { t } = useTranslation();
  const store = useFilterStore();
  const filterCount = store.activeFilterCount();

  // Collect active array filters for chips
  const activeArrayFilters: { key: string; values: string[] }[] = [];
  for (const key of FILTER_KEYS) {
    const val = store[key as keyof typeof store];
    if (Array.isArray(val) && val.length > 0) {
      activeArrayFilters.push({ key, values: val as string[] });
    }
  }

  const hasAnyFilter = filterCount > 0;

  return (
    <div style={{
      maxWidth: 1200, margin: '20px auto 0', padding: '0 20px',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{
        background: 'var(--card-bg)', borderRadius: 'var(--radius)',
        boxShadow: 'var(--card-shadow-lg)', padding: '12px 20px',
        display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
        minHeight: 50,
      }}>
        {/* Filter icon + label */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 12, fontWeight: 600, color: 'var(--ink)',
          flexShrink: 0, marginInlineEnd: 4,
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M1.5 3h13M3.5 8h9M5.5 13h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          {t('filter.filters')}
        </div>

        {/* Travel toggle */}
        <TravelToggle
          value={store.traveledAbroad}
          onChange={v => store.setFilter('traveledAbroad', v)}
        />

        {/* Gender toggle */}
        <div style={{
          display: 'flex', gap: 2, background: 'var(--sand)', borderRadius: 8, padding: 2,
        }}>
          {[
            { label: t('filter.all'), val: [] as string[] },
            { label: t('filter.male'), val: ['Male'] },
            { label: t('filter.female'), val: ['Female'] },
          ].map(o => {
            const isActive = JSON.stringify(store.genders) === JSON.stringify(o.val);
            return (
              <button
                key={o.label}
                onClick={() => store.setFilter('genders', o.val)}
                style={{
                  padding: '6px 12px', borderRadius: 6, border: 'none',
                  background: isActive ? 'var(--card-bg)' : 'transparent',
                  boxShadow: isActive ? '0 1px 4px rgba(0,0,0,0.06)' : 'none',
                  color: isActive ? 'var(--ink)' : 'var(--ink-muted)',
                  fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
                  cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
                }}
              >
                {o.label}
              </button>
            );
          })}
        </div>

        {/* Active filter chips */}
        {activeArrayFilters.map(f => (
          <FilterChip
            key={f.key}
            filterKey={f.key}
            values={f.values}
            onRemove={() => store.setFilter(f.key as never, [] as never)}
          />
        ))}

        {/* Hint when no filters */}
        {!hasAnyFilter && (
          <span style={{ fontSize: 11, color: 'var(--ink-muted)', fontStyle: 'italic' }}>
            {t('filter.clickToFilter')}
          </span>
        )}

        {/* Results count + clear */}
        {hasAnyFilter && (
          <div style={{ marginInlineStart: 'auto', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <span style={{
              fontSize: 12, color: 'var(--ink-muted)', fontWeight: 500,
            }}>
              {t('filter.showing')} <strong style={{ color: 'var(--ink)' }}>{filteredCount}</strong> {t('filter.of')} {totalCount}
            </span>
            <button
              onClick={() => store.clearAll()}
              style={{
                padding: '6px 14px', borderRadius: 8,
                border: '1px solid var(--rose)', background: 'var(--rose-light)',
                color: 'var(--rose)', fontSize: 11, fontWeight: 700,
                fontFamily: 'inherit', cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {t('filter.clearAll')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
