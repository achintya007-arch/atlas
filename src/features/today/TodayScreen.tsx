'use client';

import { useState } from 'react';
import type { AtlasView, AtlasIntents } from '@/features/now/useNow';
import type { TimelineState, TodayItem } from '@/core';
import type { Block } from '@/core/types';
import { minutesToLabel, longDate } from '@/lib/format';
import { BlockGuide } from '@/features/execution/BlockGuide';
import { EditBlockSheet } from './EditBlockSheet';

type EditState = { mode: 'add' } | { mode: 'edit'; block: Block } | null;

/**
 * TODAY — "where am I in today's journey?" A flat, calm projection of the same
 * generated instances NOW uses. No cards, no borders, no animation. Tap any block
 * to mark it Done or Skip; resolved blocks can be undone. All actions go through
 * the existing day-service intents — no business logic lives here.
 */
export function TodayScreen({ view, intents }: { view: AtlasView; intents: AtlasIntents }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [guideId, setGuideId] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditState>(null);

  if (!view.ready) {
    return (
      <main className="mx-auto flex min-h-[100dvh] max-w-md items-center justify-center px-5">
        <div className="text-[13px] text-[var(--text-faint)]">Atlas</div>
      </main>
    );
  }

  const items = view.today;
  const done = items.filter((i) => i.state === 'done').length;
  const floor = view.now?.floor;

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-md flex-col px-5 pb-10 pt-6">
      <header className="flex items-start justify-between">
        <div>
          <div className="text-[20px] font-semibold text-[var(--text)]">Today</div>
          <div className="num mt-1 text-[12px] text-[var(--text-dim)]">{longDate(view.date)}</div>
          <div className="mt-1 text-[12px] text-[var(--text-faint)]">
            {items.length === 0
              ? 'Nothing scheduled'
              : `${done} of ${items.length} done${floor && floor.required > 0 ? ` · Floor ${floor.done}/${floor.required}` : ''}`}
          </div>
        </div>
        <button
          onClick={() => setEdit({ mode: 'add' })}
          className="rounded-full border border-[var(--border)] px-3 py-1.5 text-[12px] text-[var(--text-dim)]"
        >
          + Add
        </button>
      </header>

      <section className="mt-6 flex flex-col">
        {items.length === 0 ? (
          <p className="text-[14px] text-[var(--text-dim)]">A clear day. Nothing scheduled.</p>
        ) : (
          items.map((item) => (
            <Row
              key={item.block.id}
              item={item}
              open={openId === item.block.id}
              onToggle={() => setOpenId(openId === item.block.id ? null : item.block.id)}
              onComplete={() => {
                void intents.complete(item.block.id);
                setOpenId(null);
              }}
              onSkip={() => {
                void intents.skip(item.block.id);
                setOpenId(null);
              }}
              onReopen={() => {
                void intents.reopen(item.block.id);
                setOpenId(null);
              }}
              onOpen={() => setGuideId(item.block.id)}
              onEdit={() => setEdit({ mode: 'edit', block: item.block })}
            />
          ))
        )}
      </section>

      {guideId &&
        (() => {
          const block = items.find((i) => i.block.id === guideId)?.block;
          return block ? (
            <BlockGuide
              block={block}
              minute={view.minute}
              next={view.now?.next ? { title: view.now.next.title, start: view.now.next.start } : null}
              floor={view.now?.floor ?? null}
              intents={intents}
              onClose={() => setGuideId(null)}
            />
          ) : null;
        })()}

      {edit && (
        <EditBlockSheet
          mode={edit.mode}
          block={edit.mode === 'edit' ? edit.block : undefined}
          defaultStart={view.minute}
          intents={intents}
          onClose={() => setEdit(null)}
        />
      )}
    </main>
  );
}

const STATE: Record<TimelineState, { time: string; title: string; glyph: string; glyphColor: string }> = {
  done: { time: 'text-[var(--text-faint)]', title: 'text-[var(--text-faint)] line-through', glyph: '✓', glyphColor: 'text-[var(--done)]' },
  skipped: { time: 'text-[var(--text-faint)]', title: 'text-[var(--text-faint)]', glyph: '–', glyphColor: 'text-[var(--text-faint)]' },
  current: { time: 'text-[var(--accent)]', title: 'text-[var(--text)] font-medium', glyph: '•', glyphColor: 'text-[var(--accent)]' },
  missed: { time: 'text-[var(--text-faint)]', title: 'text-[var(--text-dim)]', glyph: '○', glyphColor: 'text-[var(--text-faint)]' },
  upcoming: { time: 'text-[var(--text-dim)]', title: 'text-[var(--text)]', glyph: '○', glyphColor: 'text-[var(--text-faint)]' },
};

function Row({
  item,
  open,
  onToggle,
  onComplete,
  onSkip,
  onReopen,
  onOpen,
  onEdit,
}: {
  item: TodayItem;
  open: boolean;
  onToggle: () => void;
  onComplete: () => void;
  onSkip: () => void;
  onReopen: () => void;
  onOpen: () => void;
  onEdit: () => void;
}) {
  const { block, state } = item;
  const s = STATE[state];
  const resolved = state === 'done' || state === 'skipped';

  return (
    <div>
      <button
        onClick={onToggle}
        aria-expanded={open}
        className={`flex w-full items-center gap-3 py-3 text-left ${
          state === 'current' ? 'rounded-[10px] bg-[var(--bg-raised)] px-3' : ''
        }`}
      >
        <span className={`num w-[64px] shrink-0 text-[12px] ${s.time}`}>{minutesToLabel(block.start)}</span>
        <span className={`flex-1 text-[15px] ${s.title}`}>{block.title}</span>
        {block.isFloor && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-dim)]" aria-label="Floor" />}
        <span className={`w-5 shrink-0 text-center text-[13px] ${s.glyphColor}`} aria-hidden>
          {s.glyph}
        </span>
      </button>

      {open && (
        <div className="flex items-center gap-2 pb-3 pl-[76px]">
          {resolved ? (
            <Action onClick={onReopen}>Undo</Action>
          ) : (
            <>
              <Action primary onClick={onComplete}>
                Done
              </Action>
              <Action onClick={onSkip}>Skip</Action>
            </>
          )}
          {block.guide && <Action onClick={onOpen}>Open</Action>}
          <Action onClick={onEdit}>Edit</Action>
        </div>
      )}
    </div>
  );
}

function Action({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex min-h-[44px] items-center justify-center rounded-[8px] px-4 text-[14px] ${
        primary ? 'bg-[var(--accent)] font-medium text-[var(--on-accent)]' : 'text-[var(--text-dim)]'
      }`}
    >
      {children}
    </button>
  );
}
