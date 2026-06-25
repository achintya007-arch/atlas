import type { Season, SeasonProfile } from '@/core/types';

/**
 * The fixed catalogue of season behaviours. Kept deliberately small: only the
 * reshaping that earns its place. `sick` and `recovery` collapse the day to its
 * Floor so that resting becomes the explicitly correct, guilt-free choice.
 */
const PROFILES: Record<Season, SeasonProfile> = {
  semester: { season: 'semester', label: 'Semester', collapseToFloor: false },
  exams: { season: 'exams', label: 'Exams', collapseToFloor: false },
  crunch: { season: 'crunch', label: 'Crunch', collapseToFloor: false },
  sick: { season: 'sick', label: 'Sick', collapseToFloor: true },
  vacation: { season: 'vacation', label: 'Vacation', collapseToFloor: false },
  recovery: { season: 'recovery', label: 'Recovery', collapseToFloor: true },
};

export function seasonProfile(season: Season): SeasonProfile {
  return PROFILES[season];
}
