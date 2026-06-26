'use client';

import { executionState, type FloorStatus, type NowState } from '@/core';
import type { Block } from '@/core/types';
import type { AtlasView, AtlasIntents } from '@/features/now/useNow';
import { minutesToLabel } from '@/lib/format';

/**
 * The home cockpit — three dense layouts over one honest model. Everything shown
 * comes from the engine (the day, the current move, the floor, time, what's next);
 * nothing is fabricated. The three layouts (Cluster, Dial, Flight deck) are
 * presentation only and share `homeModel`.
 */

export type HomeLayout = 'cluster' | 'dial' | 'deck';

interface DayMark {
  readonly id: string;
  readonly left: number;
  readonly width: number;
  readonly state: string;
  readonly title: string;
}

interface HomeModel {
  readonly minute: number;
  readonly current: Block | null;
  readonly next: Block | null;
  readonly floor: FloorStatus | null;
  readonly heroEyebrow: string;
  readonly heroText: string;
  readonly heroLive: boolean;
  readonly remaining: number;
  readonly progress: number;
  readonly thread: readonly DayMark[];
  readonly nowLeft: number;
  readonly doneCount: number;
  readonly total: number;
  readonly timeLeftMin: number;
}

const DAY_START = 360; // 6:00
const DAY_END = 1380; // 23:00

function homeModel(view: AtlasView): HomeModel {
  const minute = view.minute;
  const items = view.today;
  const now: NowState | null = view.now;
  const current = now?.current ?? null;

  const starts = items.map((i) => i.block.start);
  const ends = items.map((i) => i.block.end);
  const winStart = Math.min(DAY_START, ...(starts.length ? starts : [DAY_START]));
  const winEnd = Math.max(DAY_END, ...(ends.length ? ends : [DAY_END]));
  const span = Math.max(1, winEnd - winStart);
  const pct = (m: number) => ((m - winStart) / span) * 100;

  const thread: DayMark[] = items.map((i) => ({
    id: i.block.id,
    left: pct(i.block.start),
    width: Math.max(1.5, pct(i.block.end) - pct(i.block.start)),
    state: i.state,
    title: i.block.title,
  }));

  const es = current ? executionState(current, minute) : null;

  return {
    minute,
    current,
    next: now?.next ?? null,
    floor: now?.floor ?? null,
    heroEyebrow: es ? (es.hero.kind === 'action' ? 'NOW' : "TODAY'S FOCUS") : 'OPEN TIME',
    heroText: es ? es.hero.text : 'Yours to choose',
    heroLive: es !== null,
    remaining: es ? es.time.remaining : 0,
    progress: es ? es.time.progress : 0,
    thread,
    nowLeft: Math.min(100, Math.max(0, pct(minute))),
    doneCount: items.filter((i) => i.state === 'done').length,
    total: items.length,
    timeLeftMin: Math.max(0, winEnd - minute),
  };
}

function hLeft(min: number): string {
  return min >= 60 ? `${(min / 60).toFixed(1)}h` : `${min}m`;
}

const MARK_BG: Record<string, string> = {
  done: 'bg-[var(--done)]',
  current: 'bg-[var(--accent)]',
  missed: 'bg-[var(--accent-dim)]',
  skipped: 'bg-[var(--border-strong)]',
  upcoming: 'bg-[var(--border-strong)]',
};

function DayThread({ m, tall = false }: { m: HomeModel; tall?: boolean }) {
  return (
    <div>
      <div className="etch mb-2">Today</div>
      <div className={`relative ${tall ? 'h-7' : 'h-5'}`} aria-hidden>
        {m.thread.map((d) => (
          <span
            key={d.id}
            className={`absolute bottom-0 ${d.state === 'current' ? 'h-full' : 'h-[40%]'} ${MARK_BG[d.state] ?? 'bg-[var(--border-strong)]'}`}
            style={{ left: `${d.left}%`, width: `${d.width}%` }}
          />
        ))}
        <span className="absolute top-0 bottom-0 w-px bg-[var(--text-faint)]" style={{ left: `${m.nowLeft}%` }} />
      </div>
      <div className="num mt-1 flex justify-between text-[9px] text-[var(--text-faint)]">
        <span>6a</span><span>12p</span><span>6p</span><span>11p</span>
      </div>
    </div>
  );
}

function FloorGauge({ floor }: { floor: FloorStatus | null }) {
  const req = floor?.required ?? 0;
  const done = floor?.done ?? 0;
  return (
    <div className="flex items-end gap-[3px]" aria-hidden>
      {Array.from({ length: Math.max(req, 1) }).map((_, i) => (
        <span key={i} className={`h-[14px] w-[3px] ${i < done ? 'bg-[var(--done)]' : 'bg-[var(--border-strong)]'}`} />
      ))}
    </div>
  );
}

function Vital({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex-1 rounded-[var(--radius-sm)] bg-[var(--bg-raised)] px-3 py-2.5">
      <div className="flex h-[20px] items-center">{children}</div>
      <div className="etch mt-1">{label}</div>
    </div>
  );
}

function CatchUp({ now, intents }: { now: NowState; intents: AtlasIntents }) {
  if (now.current || !now.catchUp) return null;
  const c = now.catchUp;
  return (
    <div className="flex items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-2">
      <span className="text-[12px] text-[var(--text-dim)]">Earlier: {c.title} — did it happen?</span>
      <div className="flex items-center gap-1">
        <button onClick={() => void intents.complete(c.id)} className="min-h-[40px] px-2 text-[13px] font-medium text-[var(--accent)]">Yes</button>
        <button onClick={() => void intents.skip(c.id)} className="min-h-[40px] px-2 text-[13px] text-[var(--text-faint)]">No</button>
      </div>
    </div>
  );
}

interface LayoutProps {
  readonly view: AtlasView;
  readonly intents: AtlasIntents;
  readonly onOpenGuide: () => void;
}

function HeroPanel({ m, intents, onOpenGuide }: { m: HomeModel; intents: AtlasIntents; onOpenGuide: () => void }) {
  return (
    <div className="rounded-[var(--radius)] bg-[var(--bg-raised)] p-5">
      <div className={`text-[10px] tracking-[0.18em] ${m.heroLive ? 'text-[var(--accent)]' : 'text-[var(--text-faint)]'}`}>
        {m.heroEyebrow}
      </div>
      <button onClick={onOpenGuide} className="mt-2 block text-left text-[22px] font-semibold leading-tight text-[var(--text)]">
        {m.heroText}
      </button>
      <div className="mt-4 flex items-end justify-between">
        <div>
          <span className="num text-[30px] leading-none text-[var(--text)]">{m.remaining}</span>
          <span className="etch ml-1">min</span>
        </div>
        {m.current && (
          <button
            onClick={() => void intents.complete(m.current!.id)}
            className="tap-scale rounded-[var(--radius-sm)] bg-[var(--accent)] px-5 py-2.5 text-[14px] font-medium text-[var(--on-accent)]"
          >
            Done
          </button>
        )}
      </div>
      <div className="relative mt-3 h-[3px]">
        <div className="absolute inset-0 bg-[var(--border)]" />
        <div className="absolute left-0 top-0 bottom-0 bg-[var(--accent-dim)]" style={{ width: `${Math.round(m.progress * 100)}%` }} />
        <div className="absolute top-[-3px] h-[9px] w-[2px] bg-[var(--accent)]" style={{ left: `calc(${Math.round(m.progress * 100)}% - 1px)` }} />
      </div>
    </div>
  );
}

export function ClusterHome({ view, intents, onOpenGuide }: LayoutProps) {
  const m = homeModel(view);
  return (
    <div className="flex flex-col gap-4">
      <HeroPanel m={m} intents={intents} onOpenGuide={onOpenGuide} />
      <CatchUp now={view.now!} intents={intents} />
      <DayThread m={m} />
      <div className="flex gap-2">
        <Vital label="Done"><span className="num text-[18px] text-[var(--text)]">{m.doneCount}<span className="text-[12px] text-[var(--text-faint)]">/{m.total}</span></span></Vital>
        <Vital label={`Floor ${m.floor?.done ?? 0}/${m.floor?.required ?? 0}`}><FloorGauge floor={m.floor} /></Vital>
        <Vital label="Left"><span className="num text-[18px] text-[var(--text)]">{hLeft(m.timeLeftMin)}</span></Vital>
      </div>
      {m.next && (
        <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-[12px]">
          <span className="text-[var(--text-dim)]">Next · {m.next.title}</span>
          <span className="num text-[var(--text)]">{minutesToLabel(m.next.start)}</span>
        </div>
      )}
    </div>
  );
}

export function DialHome({ view, intents, onOpenGuide }: LayoutProps) {
  const m = homeModel(view);
  const deg = Math.round(m.progress * 360);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className={`text-[10px] tracking-[0.18em] ${m.heroLive ? 'text-[var(--accent)]' : 'text-[var(--text-faint)]'}`}>{m.heroEyebrow}</div>
      <div
        className="flex h-[180px] w-[180px] items-center justify-center rounded-full"
        style={{ background: `conic-gradient(var(--accent) 0 ${deg}deg, var(--border) ${deg}deg 360deg)` }}
        aria-hidden
      >
        <div className="flex h-[150px] w-[150px] flex-col items-center justify-center rounded-full bg-[var(--bg)]">
          <span className="num text-[44px] leading-none text-[var(--text)]">{m.remaining}</span>
          <span className="etch mt-1">min left</span>
        </div>
      </div>
      <button onClick={onOpenGuide} className="px-4 text-center text-[20px] font-semibold leading-tight text-[var(--text)]">
        {m.heroText}
      </button>
      <CatchUp now={view.now!} intents={intents} />
      {m.current && (
        <button
          onClick={() => void intents.complete(m.current!.id)}
          className="tap-scale rounded-[var(--radius-sm)] bg-[var(--accent)] px-8 py-3 text-[15px] font-medium text-[var(--on-accent)]"
        >
          Done
        </button>
      )}
      <div className="flex w-full items-center justify-between border-t border-[var(--border)] pt-3 text-[12px]">
        <span className="text-[var(--text-dim)]">Floor {m.floor?.done ?? 0}/{m.floor?.required ?? 0} · {m.doneCount}/{m.total} done</span>
        {m.next && <span className="num text-[var(--text)]">Next {minutesToLabel(m.next.start)}</span>}
      </div>
    </div>
  );
}

function DeckRow({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  const inner = (
    <div className="flex items-center justify-between border-b border-[var(--border)] py-3">
      <span className="etch">{label}</span>
      <div className="text-right">{children}</div>
    </div>
  );
  return onClick ? <button onClick={onClick} className="block w-full text-left">{inner}</button> : inner;
}

export function DeckHome({ view, intents, onOpenGuide }: LayoutProps) {
  const m = homeModel(view);
  return (
    <div className="flex flex-col">
      <DeckRow label={m.heroEyebrow} onClick={onOpenGuide}>
        <span className="text-[16px] font-medium text-[var(--text)]">{m.heroText}</span>
      </DeckRow>
      <DeckRow label="Time">
        <span className="num text-[18px] text-[var(--text)]">{m.remaining}<span className="text-[11px] text-[var(--text-faint)]">m</span></span>
      </DeckRow>
      <DeckRow label={`Floor ${m.floor?.done ?? 0}/${m.floor?.required ?? 0}`}>
        <FloorGauge floor={m.floor} />
      </DeckRow>
      <DeckRow label="Next">
        {m.next ? (
          <span className="text-[14px] text-[var(--text)]">{m.next.title} <span className="num text-[var(--text-dim)]">{minutesToLabel(m.next.start)}</span></span>
        ) : (
          <span className="text-[14px] text-[var(--text-faint)]">—</span>
        )}
      </DeckRow>
      <div className="py-3">
        <DayThread m={m} tall />
      </div>
      <CatchUp now={view.now!} intents={intents} />
      {m.current && (
        <button
          onClick={() => void intents.complete(m.current!.id)}
          className="tap-scale mt-3 min-h-[48px] rounded-[var(--radius-sm)] bg-[var(--accent)] text-center text-[15px] font-medium text-[var(--on-accent)]"
        >
          Done
        </button>
      )}
    </div>
  );
}
