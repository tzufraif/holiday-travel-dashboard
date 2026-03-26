import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { td } from '../../utils/i18nHelpers';

interface FilterModalProps {
  title: string;
  options: string[];
  selected: string[];
  onApply: (values: string[]) => void;
  onClose: () => void;
  color?: string;
}

export function FilterModal({ title, options, selected, onApply, onClose, color = 'var(--blue)' }: FilterModalProps) {
  const { t } = useTranslation();
  const [localSelected, setLocalSelected] = useState<string[]>(selected);

  // Sync if parent selected changes while open
  useEffect(() => { setLocalSelected(selected); }, [selected]);

  const toggle = (val: string) => {
    setLocalSelected(prev =>
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  const selectAll = () => setLocalSelected([...options]);
  const clearAll = () => setLocalSelected([]);

  const hasChanges = JSON.stringify([...localSelected].sort()) !== JSON.stringify([...selected].sort());
  const allSelected = localSelected.length === options.length;
  const noneSelected = localSelected.length === 0;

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
        width: 'min(420px, 90vw)', maxHeight: '80vh',
        display: 'flex', flexDirection: 'column',
        zIndex: 1001, overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px 16px', borderBottom: '1px solid var(--sand-dark)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: color, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 4 }}>
              {t('filter.filterBy')}
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)', fontFamily: "'Playfair Display', serif" }}>
              {title}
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

        {/* Select all / Clear all */}
        <div style={{
          padding: '10px 24px', display: 'flex', gap: 8,
          borderBottom: '1px solid var(--sand)',
        }}>
          <button
            onClick={selectAll}
            disabled={allSelected}
            style={{
              padding: '5px 12px', borderRadius: 6,
              border: '1px solid var(--sand-dark)',
              background: allSelected ? 'var(--sand)' : 'var(--card-bg)',
              color: allSelected ? 'var(--ink-muted)' : 'var(--ink-light)',
              fontSize: 11, fontWeight: 600, fontFamily: 'inherit',
              cursor: allSelected ? 'default' : 'pointer',
            }}
          >
            {t('filter.selectAll')}
          </button>
          <button
            onClick={clearAll}
            disabled={noneSelected}
            style={{
              padding: '5px 12px', borderRadius: 6,
              border: '1px solid var(--sand-dark)',
              background: noneSelected ? 'var(--sand)' : 'var(--card-bg)',
              color: noneSelected ? 'var(--ink-muted)' : 'var(--ink-light)',
              fontSize: 11, fontWeight: 600, fontFamily: 'inherit',
              cursor: noneSelected ? 'default' : 'pointer',
            }}
          >
            {t('filter.clearAll')}
          </button>
          <span style={{
            marginInlineStart: 'auto', fontSize: 11, color: 'var(--ink-muted)',
            fontWeight: 500, alignSelf: 'center',
          }}>
            {t('filter.selected', { count: localSelected.length, total: options.length })}
          </span>
        </div>

        {/* Options list */}
        <div style={{
          padding: '8px 12px', overflowY: 'auto', flex: 1,
          maxHeight: 'calc(80vh - 200px)',
        }}>
          {options.map(opt => {
            const isChecked = localSelected.includes(opt);
            return (
              <label
                key={opt}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', borderRadius: 8,
                  cursor: 'pointer', transition: 'background 0.1s',
                  background: isChecked ? color + '08' : 'transparent',
                }}
                onMouseEnter={e => { if (!isChecked) e.currentTarget.style.background = 'var(--sand)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = isChecked ? color + '08' : 'transparent'; }}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: 5,
                  border: isChecked ? `2px solid ${color}` : '2px solid var(--sand-dark)',
                  background: isChecked ? color : 'var(--card-bg)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.15s', flexShrink: 0,
                }}>
                  {isChecked && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6L5 8.5L9.5 3.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(opt)}
                  style={{ display: 'none' }}
                />
                <span style={{
                  fontSize: 13, fontWeight: isChecked ? 600 : 400,
                  color: isChecked ? 'var(--ink)' : 'var(--ink-light)',
                }}>
                  {td(opt)}
                </span>
              </label>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 24px', borderTop: '1px solid var(--sand-dark)',
          display: 'flex', gap: 10, justifyContent: 'flex-end',
        }}>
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
            onClick={() => { onApply(localSelected); onClose(); }}
            style={{
              padding: '9px 24px', borderRadius: 8,
              border: 'none',
              background: hasChanges || localSelected.length !== selected.length ? color : 'var(--ink-muted)',
              color: 'white',
              fontSize: 13, fontWeight: 700, fontFamily: 'inherit',
              cursor: 'pointer', transition: 'background 0.15s',
            }}
          >
            {t('filter.applyFilter')}
          </button>
        </div>
      </div>
    </>
  );
}
