import type { BlockKind, Pillar } from '@/core/types';

export const PILLAR_LABEL: Record<Pillar, string> = {
  health: 'Health',
  career: 'Career',
  learning: 'Learning',
  relationships: 'Relationships',
  mind: 'Mind',
};

/** A calm, human label for each kind — used in the one-move card. */
export const KIND_LABEL: Record<BlockKind, string> = {
  class: 'Class',
  gym: 'Gym',
  football: 'Football',
  deepwork: 'Deep Work',
  relationship: 'Relationship',
  guitar: 'Guitar',
  meal: 'Meal',
  buffer: 'Buffer',
};
