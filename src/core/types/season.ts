/**
 * Seasons are the global mode of life. Switching season reshapes the entire day
 * in a single tap, so the OS adapts to me instead of forcing me to reconfigure
 * it. A Tuesday in October is not a Tuesday during finals or while sick.
 */
export type Season =
  | 'semester'
  | 'exams'
  | 'crunch'
  | 'sick'
  | 'vacation'
  | 'recovery';

/**
 * How a season reshapes the day. Intentionally small for now — the honest
 * minimum that proves the concept. `collapseToFloor` is the load-bearing one:
 * during illness or recovery, the day collapses to only its Floor, and every
 * non-essential block silently steps aside. No guilt, just less.
 */
export interface SeasonProfile {
  readonly season: Season;
  readonly label: string;
  /** When true, only Floor blocks are surfaced; everything else is hidden. */
  readonly collapseToFloor: boolean;
}
