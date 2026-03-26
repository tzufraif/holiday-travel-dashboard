import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useFilterStore } from '../../store/filterStore';
import { useFilterDimensions, type FilterDimension } from '../../hooks/useFilterDimensions';
import { td } from '../../utils/i18nHelpers';

interface MultiFilterModalProps {
  /** Which dimension to expand by default (the card's "own" dimension) */
  primaryKey?: string;
  onClose: () => void;
}

const GROUP_LABELS: Record<string, string> = {
  demographics: 'sections.demographics.label',
  travel:       'sections.travelHabits.label',
  booking:      'sections.bookingBehavior.label',
};

export function MultiFilterModal({ primaryKey, onClose }: MultiFilterModalProps) {
  const { t } = useTranslation();
  const store = useFilterStore();
  const dimensions = useFilterDimensions();

  // Local copy of all array filters so we can batch-apply
  const [local, setLocal] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {};
    for (const dim of dimensions) {
      init[dim.key] = [...(store[dim.key as keyof typeof store] as string[])];
    }
    return init;
  });

  // Which sections are expanded — primary starts open
  const [expanded, setExpanded] = useState<Set<string>>(() => {
    const s = new Set<string>();
    if (primaryKey) s.add(primaryKey);
    return s;
  });

  // Sync if store changes externally
  useEffect(() => {
    const updated: Record<string, string[]> = {};
    for (const dim of dimensions) {
      updated[dim.key] = [...(store[dim.key as keyof typeof store] as string[])];
    }
    setLocal(updated);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleExpand = (key: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const toggleOption = (dimKey: string, option: string) => {
    setLocal(prev => {
      const current = prev[dimKey] || [];
      const next = current.includes(option)
        ? current.filter(v => v !== option)
        : [...current, option];
      return { ...prev, [dimKey]: next };
    });
  };

  const selectAll = (dim: FilterDimension) => {
    setLocal(prev => ({ ...prev, [dim.key]: [...dim.options] }));
  };

  const clearDim = (dimKey: string) => {
    setLocal(prev => ({ ...prev, [dimKey]: [] }));
  };

  const apply = () => {
    for (const dim of dimensions) {
      const prev = store[dim.key as keyof typeof store] as string[];
      const next = local[dim.key] || [];
      if (JSON.stringify([...prev].sort()) !== JSON.stringify([...next].sort())) {
        store.setFilter(dim.key as never, next as never);
      }
    }
    onClose();
  };

  // Count total changes
  const totalLocalActive = Object.values(local).reduce((s, arr) => s + (arr.length > 0 ? 1 : 0), 0);

  // Group dimensions
  const groups = ['demographics', 'travel', 'booking'] as const;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(26,26,46,0.35)',
          backdropFilter: 'blur(2px)', zIndex: 1000,
        }}
      />

      {/* Modal */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'var(--card-bg)', borderRadius: 'var(--radius)',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        width: 'min(520px, 92vw)', maxHeight: '85vh',
        display: 'flex', flexDirection: 'column',
        zIndex: 1001, overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 24px 14px', borderBottom: '1px solid var(--sand-dark)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{
              fontSize: 11, fontWeight: 600, color: 'var(--blue)',
              textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4,
            }}>
              {t('filter.filters')}
            </div>
            <div style={{
              fontSize: 18, fontWeight: 700, color: 'var(--ink)',
              fontFamily: "'Playfair Display', serif",
            }}>
              {t('filter.filterBy')}
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 32, height: 32, borderRadius: 8,
              border: 'none', background: 'var(--sand)',
              color: 'var(--ink-muted)', fontSize: 16,
              cursor: 'pointer', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            ✕
          </button>
        </div>

        {/* Body — scrollable list of dimension groups */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '6px 0' }}>
          {groups.map(groupKey => {
            const dims = dimensions.filter(d => d.group === groupKey);
            return (
              <div key={groupKey}>
                {/* Group header */}
                <div style={{
                  padding: '10px 24px 4px',
                  fontSize: 10, fontWeight: 700, letterSpacing: 1.5,
                  textTransform: 'uppercase', color: 'var(--ink-muted)',
                }}>
                  {t(GROUP_LABELS[groupKey])}
                </div>

                {dims.map(dim => {
                  const isExpanded = expanded.has(dim.key);
                  const selected = local[dim.key] || [];
                  const activeCount = selected.length;

                  return (
                    <div key={dim.key} style={{ borderBottom: '1px solid var(--sand)' }}>
                      {/* Dimension row */}
                      <div
                        onClick={() => toggleExpand(dim.key)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '11px 24px', cursor: 'pointer',
                          background: isExpanded ? dim.color + '06' : 'transparent',
                          transition: 'background 0.1s',
                        }}
                      >
                        {/* Expand chevron */}
                        <svg
                          width="12" height="12" viewBox="0 0 12 12" fill="none"
                          style={{
                            transform: isExpanded ? 'rotate(90deg)' : 'rotate(0)',
                            transition: 'transform 0.2s', flexShrink: 0,
                          }}
                        >
                          <path d="M4 2L8 6L4 10" stroke={isExpanded ? dim.color : 'var(--ink-muted)'}
                            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>

                        <span style={{
                          fontSize: 13, fontWeight: 600,
                          color: activeCount > 0 ? dim.color : 'var(--ink)',
                          flex: 1,
                        }}>
                          {t(`filter.chipLabels.${dim.labelKey}`)}
                        </span>

                        {activeCount > 0 && (
                          <span style={{
                            background: dim.color, color: 'white',
                            borderRadius: 10, fontSize: 10, fontWeight: 700,
                            padding: '2px 7px', lineHeight: '14px',
                          }}>
                            {activeCount}
                          </span>
                        )}
                      </div>

                      {/* Expanded options */}
                      {isExpanded && (
                        <div style={{ padding: '0 24px 10px 36px' }}>
                          {/* Select All / Clear */}
                          <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                            <button
                              onClick={() => selectAll(dim)}
                              disabled={selected.length === dim.options.length}
                              style={{
                                padding: '3px 10px', borderRadius: 5,
                                border: '1px solid var(--sand-dark)',
                                background: selected.length === dim.options.length ? 'var(--sand)' : 'var(--card-bg)',
                                color: 'var(--ink-light)', fontSize: 10, fontWeight: 600,
                                fontFamily: 'inherit', cursor: 'pointer',
                              }}
                            >
                              {t('filter.selectAll')}
                            </button>
                            <button
                              onClick={() => clearDim(dim.key)}
                              disabled={selected.length === 0}
                              style={{
                                padding: '3px 10px', borderRadius: 5,
                                border: '1px solid var(--sand-dark)',
                                background: selected.length === 0 ? 'var(--sand)' : 'var(--card-bg)',
                                color: 'var(--ink-light)', fontSize: 10, fontWeight: 600,
                                fontFamily: 'inherit', cursor: 'pointer',
                              }}
                            >
                              {t('filter.clearAll')}
                            </button>
                          </div>

                          {/* Checkbox grid */}
                          <div style={{
                            display: 'flex', flexWrap: 'wrap', gap: '4px 12px',
                          }}>
                            {dim.options.map(opt => {
                              const isChecked = selected.includes(opt);
                              return (
                                <label
                                  key={opt}
                                  style={{
                                    display: 'flex', alignItems: 'center', gap: 6,
                                    padding: '4px 6px', borderRadius: 6,
                                    cursor: 'pointer', minWidth: '45%',
                                    background: isChecked ? dim.color + '08' : 'transparent',
                                  }}
                                >
                                  <div style={{
                                    width: 16, height: 16, borderRadius: 4,
                                    border: isChecked ? `2px solid ${dim.color}` : '2px solid var(--sand-dark)',
                                    background: isChecked ? dim.color : 'var(--card-bg)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    transition: 'all 0.12s', flexShrink: 0,
                                  }}>
                                    {isChecked && (
                                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                                        <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2"
                                          strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    )}
                                  </div>
                                  <input type="checkbox" checked={isChecked}
                                    onChange={() => toggleOption(dim.key, opt)}
                                    style={{ display: 'none' }} />
                                  <span style={{
                                    fontSize: 12, fontWeight: isChecked ? 600 : 400,
                                    color: isChecked ? 'var(--ink)' : 'var(--ink-light)',
                                  }}>
                                    {td(opt)}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px', borderTop: '1px solid var(--sand-dark)',
          display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span style={{ fontSize: 11, color: 'var(--ink-muted)', fontWeight: 500 }}>
            {totalLocalActive > 0
              ? t('filter.filtersActive', { count: totalLocalActive })
              : ''}
          </span>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={onClose}
              style={{
                padding: '9px 20px', borderRadius: 8,
                border: '1px solid var(--sand-dark)',
                background: 'var(--card-bg)', color: 'var(--ink-light)',
                fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                cursor: 'pointer',
              }}
            >
              {t('filter.cancel')}
            </button>
            <button
              onClick={apply}
              style={{
                padding: '9px 24px', borderRadius: 8,
                border: 'none', background: 'var(--blue)',
                color: 'white', fontSize: 13, fontWeight: 700,
                fontFamily: 'inherit', cursor: 'pointer',
                transition: 'background 0.15s',
              }}
            >
              {t('filter.applyFilter')}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
