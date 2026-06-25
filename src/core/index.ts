/**
 * Public surface of the pure Atlas engine. The app composes its behaviour out of
 * these exports alone. This module imports no React and no Dexie — and never will.
 */
export * from './types';
export { weekdayOf, isISODate, isValidMinutes } from './time/date';
export { generateInstances } from './planning/generateInstances';
export { evaluateFloor, type FloorStatus } from './floor/evaluateFloor';
export { resolveNow, type NowState } from './now/resolveNow';
export { projectDay, type TodayItem, type TimelineState } from './today/projectDay';
export { seasonProfile } from './season/seasonProfiles';
