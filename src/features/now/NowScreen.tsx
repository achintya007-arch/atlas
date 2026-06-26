'use client';

import { useEffect, useState } from 'react';
import type { AtlasView, AtlasIntents } from './useNow';
import { DailyClose } from '@/features/close/DailyClose';
import { MoreSheet } from '@/features/data/MoreSheet';
import { BlockGuide } from '@/features/execution/BlockGuide';
import { PlaybookEditor } from '@/features/playbooks/PlaybookEditor';
import { ClusterHome, DialHome, DeckHome, type HomeLayout } from '@/features/home/Home';
import { greeting, longDate } from '@/lib/format';

type Sheet = 'none' | 'close' | 'more' | 'guide' | 'guides';

const LAYOUTS: Record<HomeLayout, (p: { view: AtlasView; intents: AtlasIntents; onOpenGuide: () => void }) => React.ReactNode> = {
  cluster: ClusterHome,
  dial: DialHome,
  deck: DeckHome,
};

/**
 * The home shell. It owns the sheets and the current home layout, and renders one
 * of three dense cockpit bodies (Cluster / Dial / Flight deck) over the same honest
 * engine state. The layout choice persists locally so it can be lived with.
 */
export function NowScreen({ view, intents }: { view: AtlasView; intents: AtlasIntents }) {
  const [sheet, setSheet] = useState<Sheet>('none');
  const [layout, setLayout] = useState<HomeLayout>('cluster');

  useEffect(() => {
    const saved = localStorage.getItem('atlas-home') as HomeLayout | null;
    if (saved === 'cluster' || saved === 'dial' || saved === 'deck') setLayout(saved);
  }, []);

  const chooseLayout = (l: HomeLayout) => {
    setLayout(l);
    localStorage.setItem('atlas-home', l);
  };

  if (!view.ready || view.now === null) {
    return (
      <main className="mx-auto flex min-h-[100dvh] max-w-md items-center justify-center px-5">
        <div className="text-[13px] text-[var(--text-faint)]">Atlas</div>
      </main>
    );
  }

  const { now } = view;
  const Body = LAYOUTS[layout];

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 pb-8 pt-9">
      <header className="flex items-start justify-between">
        <div>
          <div className="text-[20px] font-semibold text-[var(--text)]">{greeting(view.minute)}.</div>
          <div className="num mt-1 text-[12px] text-[var(--text-dim)]">{longDate(view.date)}</div>
        </div>
        <button
          onClick={() => setSheet('more')}
          aria-label={`Season: ${view.season}. Open season and data.`}
          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-[12px] capitalize text-[var(--text-dim)]"
        >
          {view.season}
        </button>
      </header>

      <section className="mt-7 flex-1">
        <Body view={view} intents={intents} onOpenGuide={() => setSheet('guide')} />
      </section>

      <footer className="mt-8 flex items-center justify-end border-t border-[var(--border)] pt-5">
        <button
          onClick={() => setSheet('close')}
          className={`rounded-[var(--radius-sm)] px-4 py-2.5 text-[13px] font-medium ${
            view.closedToday
              ? 'text-[var(--text-dim)]'
              : 'bg-[var(--bg-raised)] text-[var(--text)] ring-1 ring-[var(--border-strong)]'
          }`}
        >
          {view.closedToday ? 'Day closed' : 'Close the day'}
        </button>
      </footer>

      {sheet === 'close' && (
        <DailyClose
          date={view.date}
          existing={view.closedToday}
          onSave={async (c) => {
            await intents.close(c);
            setSheet('none');
          }}
          onDismiss={() => setSheet('none')}
        />
      )}

      {sheet === 'more' && (
        <MoreSheet
          season={view.season}
          layout={layout}
          onLayout={chooseLayout}
          onSeason={async (s) => {
            await intents.changeSeason(s);
          }}
          onImported={() => void intents.refresh()}
          onEditGuides={() => setSheet('guides')}
          onDismiss={() => setSheet('none')}
        />
      )}

      {sheet === 'guide' && now.current && (
        <BlockGuide
          block={now.current}
          minute={view.minute}
          next={now.next ? { title: now.next.title, start: now.next.start } : null}
          floor={now.floor}
          intents={intents}
          onClose={() => setSheet('none')}
        />
      )}

      {sheet === 'guides' && <PlaybookEditor onClose={() => setSheet('none')} />}
    </main>
  );
}
