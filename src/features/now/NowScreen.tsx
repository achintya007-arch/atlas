'use client';

import { useState } from 'react';
import type { AtlasView, AtlasIntents } from './useNow';
import { NowCard } from './NowCard';
import { DailyClose } from '@/features/close/DailyClose';
import { MoreSheet } from '@/features/data/MoreSheet';
import { BlockGuide } from '@/features/execution/BlockGuide';
import { PlaybookEditor } from '@/features/playbooks/PlaybookEditor';
import { greeting, longDate } from '@/lib/format';

type Sheet = 'none' | 'close' | 'more' | 'guide' | 'guides';

/**
 * Mission control — and a calm one. One move in the centre, a quiet Floor line at
 * the foot, the day's close within reach. Everything shown here is derived state
 * from the engine; this component renders and dispatches, nothing more.
 */
export function NowScreen({ view, intents }: { view: AtlasView; intents: AtlasIntents }) {
  const [sheet, setSheet] = useState<Sheet>('none');

  if (!view.ready || view.now === null) {
    return (
      <main className="mx-auto flex min-h-[100dvh] max-w-md items-center justify-center px-5">
        <div className="text-[13px] text-[var(--text-faint)]">Atlas</div>
      </main>
    );
  }

  const { now } = view;
  const floor = now.floor;

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 pb-8 pt-10">
      <header className="flex items-start justify-between">
        <div>
          <div className="text-[20px] font-semibold text-[var(--text)]">{greeting(view.minute)}.</div>
          <div className="mt-1 text-[13px] text-[var(--text-dim)]">{longDate(view.date)}</div>
        </div>
        <button
          onClick={() => setSheet('more')}
          aria-label={`Season: ${view.season}. Open season and data.`}
          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-[12px] capitalize text-[var(--text-dim)]"
        >
          {view.season}
        </button>
      </header>

      <section className="mt-10 flex-1">
        <NowCard
          now={now}
          onComplete={intents.complete}
          onSkip={intents.skip}
          onOpenGuide={() => setSheet('guide')}
        />
      </section>

      <footer className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-5">
        <div className="flex items-center gap-3">
          <FloorDots required={floor.required} done={floor.done} met={floor.met} />
          <span className="text-[12px] text-[var(--text-dim)]">
            {floor.required === 0
              ? 'No floor today'
              : floor.met
                ? 'Floor met — today counts'
                : `Floor ${floor.done}/${floor.required}`}
          </span>
        </div>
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

function FloorDots({ required, done, met }: { required: number; done: number; met: boolean }) {
  if (required === 0) return <span className="h-2 w-2 rounded-full bg-[var(--text-faint)]" aria-hidden />;
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {Array.from({ length: required }).map((_, i) => (
        <span
          key={i}
          className={`h-2 w-2 rounded-full ${
            i < done ? (met ? 'bg-[var(--accent)]' : 'bg-[var(--accent-dim)]') : 'bg-[var(--border-strong)]'
          }`}
        />
      ))}
    </div>
  );
}
