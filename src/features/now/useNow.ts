'use client';

import { useCallback, useEffect, useState } from 'react';
import { resolveNow, projectDay, type NowState, type TodayItem } from '@/core';
import type { DailyClose, ISODate, Season } from '@/core/types';
import { nowMinutes, todayISO } from '@/lib/clock';
import {
  addBlock,
  completeBlock,
  ensureDay,
  getClose,
  getSeason,
  removeBlock,
  reopenBlock,
  saveClose,
  seedIfEmpty,
  setNotes,
  setObjective,
  setSeason,
  skipBlock,
  toggleStep,
  updateBlock,
  type NewBlock,
} from '@/lib/atlas/dayService';

export interface AtlasView {
  readonly ready: boolean;
  readonly date: ISODate;
  readonly minute: number;
  readonly season: Season;
  readonly now: NowState | null;
  /** The full day as a chronological projection — powers the TODAY view. */
  readonly today: TodayItem[];
  readonly closedToday: boolean;
}

export interface AtlasIntents {
  complete: (id: string) => Promise<void>;
  skip: (id: string) => Promise<void>;
  reopen: (id: string) => Promise<void>;
  changeSeason: (season: Season) => Promise<void>;
  close: (close: DailyClose) => Promise<void>;
  setObjective: (id: string, objective: string) => Promise<void>;
  toggleStep: (id: string, stepId: string) => Promise<void>;
  setNotes: (id: string, notes: string) => Promise<void>;
  addBlock: (b: NewBlock) => Promise<void>;
  updateBlock: (id: string, changes: { title?: string; start?: number; end?: number }) => Promise<void>;
  removeBlock: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

/**
 * The single React binding to Atlas. It holds no business rules: it loads today's
 * blocks, asks the pure engine to `resolveNow`, and re-derives on a one-minute
 * tick or after any intent. Components consume `view` and call `intents`.
 */
export function useNow(): { view: AtlasView; intents: AtlasIntents } {
  const [view, setView] = useState<AtlasView>({
    ready: false,
    date: todayISO(),
    minute: nowMinutes(),
    season: 'semester',
    now: null,
    today: [],
    closedToday: false,
  });

  const refresh = useCallback(async () => {
    await seedIfEmpty();
    const date = todayISO();
    const minute = nowMinutes();
    const [blocks, season, close] = await Promise.all([ensureDay(date), getSeason(), getClose(date)]);
    setView({
      ready: true,
      date,
      minute,
      season,
      now: resolveNow(blocks, minute, season),
      today: projectDay(blocks, minute),
      closedToday: close !== undefined,
    });
  }, []);

  useEffect(() => {
    void refresh();
    const tick = setInterval(() => void refresh(), 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refresh]);

  const intents: AtlasIntents = {
    complete: async (id) => {
      await completeBlock(id);
      await refresh();
    },
    skip: async (id) => {
      await skipBlock(id);
      await refresh();
    },
    reopen: async (id) => {
      await reopenBlock(id);
      await refresh();
    },
    changeSeason: async (season) => {
      await setSeason(season);
      await refresh();
    },
    close: async (close) => {
      await saveClose(close);
      await refresh();
    },
    setObjective: async (id, objective) => {
      await setObjective(id, objective);
      await refresh();
    },
    toggleStep: async (id, stepId) => {
      await toggleStep(id, stepId);
      await refresh();
    },
    setNotes: async (id, notes) => {
      await setNotes(id, notes);
      await refresh();
    },
    addBlock: async (b) => {
      await addBlock(todayISO(), b);
      await refresh();
    },
    updateBlock: async (id, changes) => {
      await updateBlock(id, changes);
      await refresh();
    },
    removeBlock: async (id) => {
      await removeBlock(id);
      await refresh();
    },
    refresh,
  };

  return { view, intents };
}
