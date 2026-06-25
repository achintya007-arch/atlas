'use client';

import { useState } from 'react';
import { useNow } from '@/features/now/useNow';
import { NowScreen } from '@/features/now/NowScreen';
import { TodayScreen } from '@/features/today/TodayScreen';

type Tab = 'now' | 'today';

/**
 * The shell owns the single Atlas data source (`useNow`) and switches between its
 * two projections: NOW (the default — "what should I do right now?") and TODAY
 * ("where am I in today's journey?"). Both read the same loaded state, so an
 * action in one is reflected in the other instantly, with no reload.
 */
export function AtlasShell() {
  const [tab, setTab] = useState<Tab>('now');
  const { view, intents } = useNow();

  return (
    <div className="mx-auto max-w-md">
      <nav className="flex items-center justify-center gap-6 pt-5 text-[13px]" aria-label="View">
        <TabButton label="Now" active={tab === 'now'} onClick={() => setTab('now')} />
        <TabButton label="Today" active={tab === 'today'} onClick={() => setTab('today')} />
      </nav>

      {tab === 'now' ? (
        <NowScreen view={view} intents={intents} />
      ) : (
        <TodayScreen view={view} intents={intents} />
      )}
    </div>
  );
}

function TabButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`min-h-[44px] px-2 uppercase tracking-[0.18em] ${
        active ? 'text-[var(--text)]' : 'text-[var(--text-faint)]'
      }`}
    >
      {label}
    </button>
  );
}
