import { z } from 'zod';

/**
 * Runtime schemas for everything Atlas persists. These are the gatekeepers for
 * Import: nothing enters the database without passing validation here first.
 * They mirror the `core` types, but live in `db/` because validation is an I/O
 * concern — `core` stays pure and dependency-free.
 */

export const CURRENT_SCHEMA_VERSION = 1 as const;

const zMinutes = z.number().int().min(0).max(1439);
const zISODate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
// Literal union so the inferred type is exactly `Weekday` (0..6), matching core.
const zWeekday = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
  z.literal(6),
]);

const zPillar = z.enum(['health', 'career', 'learning', 'relationships', 'mind']);
const zBlockKind = z.enum([
  'class',
  'gym',
  'football',
  'deepwork',
  'relationship',
  'guitar',
  'meal',
  'buffer',
]);
const zBlockStatus = z.enum(['pending', 'active', 'done', 'skipped']);
const zSeason = z.enum(['semester', 'exams', 'crunch', 'sick', 'vacation', 'recovery']);
const zEnergy = z.enum(['low', 'med', 'high']);

const zRecurrence = z.discriminatedUnion('type', [
  z.object({ type: z.literal('weekly'), days: z.array(zWeekday).readonly(), start: zMinutes, end: zMinutes }),
  z.object({ type: z.literal('oneoff'), date: zISODate, start: zMinutes, end: zMinutes }),
]);

export const zTemplate = z.object({
  id: z.string().min(1),
  kind: zBlockKind,
  title: z.string(),
  pillar: zPillar,
  recurrence: zRecurrence,
  fixed: z.boolean(),
  isFloor: z.boolean(),
  active: z.boolean(),
  identity: z.string().optional(),
});

export const zInstance = z.object({
  id: z.string().min(1),
  templateId: z.string().min(1),
  date: zISODate,
  kind: zBlockKind,
  title: z.string(),
  pillar: zPillar,
  start: zMinutes,
  end: zMinutes,
  fixed: z.boolean(),
  isFloor: z.boolean(),
  status: zBlockStatus,
});

export const zCompletion = z.object({
  id: z.string().min(1),
  instanceId: z.string().min(1),
  date: zISODate,
  completedAt: z.number(),
  payload: z.unknown().optional(),
});

export const zDailyClose = z.object({
  date: zISODate,
  energy: zEnergy,
  mood: z.string(),
  landed: z.string(),
  closedAt: z.number(),
});

export const zSettings = z.object({
  id: z.literal('singleton'),
  currentSeason: zSeason,
  createdAt: z.number(),
});

export const zSnapshot = z.object({
  templates: z.array(zTemplate),
  instances: z.array(zInstance),
  completions: z.array(zCompletion),
  closes: z.array(zDailyClose),
  settings: zSettings.nullable(),
});

export const zExport = z.object({
  app: z.literal('atlas'),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.number(),
  data: zSnapshot,
});

export type AtlasSnapshot = z.infer<typeof zSnapshot>;
export type AtlasExport = z.infer<typeof zExport>;
