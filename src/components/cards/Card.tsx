import { type ReactNode, useState } from 'react';
import { MultiFilterModal } from '../layout/MultiFilterModal';
import { useFilterStore } from '../../store/filterStore';

interface CardProps {
  icon: string;
  iconBg: string;
  title: string;
  children: ReactNode;
  note?: string;
  /** Which filter store key this card "owns" (used to highlight and auto-expand) */
  filterKey?: string;
}

export function Card({ icon, iconBg, title, children, note, filterKey }: CardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const store = useFilterStore();

  // Check if this card's primary dimension has active filters
  const activeCount = filterKey
    ? ((store[filterKey as keyof typeof store] as string[] | undefined) ?? []).length
    : 0;

  // Check global filter count for the filter icon badge
  const totalActive = store.activeFilterCount();

  return (
    <>
      <div
        className="card"
        style={{
          position: 'relative',
          cursor: 'pointer',
          outline: activeCount > 0 ? '2px solid var(--blue)' : undefined,
          outlineOffset: -2,
          transition: 'outline 0.15s, box-shadow 0.2s',
        }}
        onClick={() => setModalOpen(true)}
      >
        {/* Card title row */}
        <div className="card-title" style={{ justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="icon" style={{ background: iconBg }}>{icon}</span>
            {title}
          </span>
          <span style={{
            display: 'flex', alignItems: 'center', gap: 4,
            fontSize: 11, fontWeight: 600,
            color: totalActive > 0 ? 'var(--blue)' : 'var(--ink-muted)',
            opacity: totalActive > 0 ? 1 : 0.45,
            transition: 'opacity 0.15s, color 0.15s',
          }}>
            {activeCount > 0 && (
              <span style={{
                background: 'var(--blue)', color: 'white',
                borderRadius: 10, fontSize: 9, fontWeight: 700,
                padding: '1px 6px', lineHeight: '14px',
              }}>
                {activeCount}
              </span>
            )}
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
              <path d="M1.5 3h13M3.5 8h9M5.5 13h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
        </div>

        {children}

        {note && (
          <div style={{ fontSize: 11, color: 'var(--ink-muted)', marginTop: 10, textAlign: 'center' }}>
            {note}
          </div>
        )}
      </div>

      {/* Multi-filter modal */}
      {modalOpen && (
        <MultiFilterModal
          primaryKey={filterKey}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
