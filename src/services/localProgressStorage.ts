import { z } from 'zod';
import type { LocalFormProgress } from '../features/form/types/form';
import { createSubmissionId } from '../utils/createSubmissionId';

export const LOCAL_PROGRESS_VERSION = 2;
const KEY_PREFIX = 'know-someone:form-progress:';

const baseProgressSchema = z.object({
  formId: z.string().min(1),
  respondentName: z.string().optional(),
  currentQuestionIndex: z.number().int().nonnegative(),
  answers: z.record(z.string(), z.unknown()),
  startedAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  completed: z.boolean(),
});

const progressV1Schema = baseProgressSchema.extend({ version: z.literal(1) });

const progressV2Schema = baseProgressSchema.extend({
  version: z.literal(LOCAL_PROGRESS_VERSION),
  completedAt: z.iso.datetime().optional(),
  submissionId: z.uuid(),
  syncStatus: z.enum(['pending', 'synced', 'failed']),
  syncedAt: z.iso.datetime().optional(),
  lastSyncError: z.string().optional(),
});

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage
      ? window.localStorage
      : null;
  } catch {
    return null;
  }
}

function migrateProgress(parsed: unknown): LocalFormProgress | null {
  const current = progressV2Schema.safeParse(parsed);
  if (current.success) return current.data;

  const previous = progressV1Schema.safeParse(parsed);
  if (!previous.success) return null;

  return {
    ...previous.data,
    version: LOCAL_PROGRESS_VERSION,
    completedAt: previous.data.completed ? previous.data.updatedAt : undefined,
    submissionId: createSubmissionId(),
    syncStatus: 'pending',
  };
}

export function getProgressKey(formId: string): string {
  return `${KEY_PREFIX}${formId}`;
}

export function saveProgress(progress: LocalFormProgress): boolean {
  const storage = getStorage();
  if (!storage) return false;

  try {
    const validProgress = progressV2Schema.parse(progress);
    storage.setItem(getProgressKey(progress.formId), JSON.stringify(validProgress));
    return true;
  } catch {
    return false;
  }
}

export function loadProgress(formId: string): LocalFormProgress | null {
  const storage = getStorage();
  if (!storage) return null;

  try {
    const serialized = storage.getItem(getProgressKey(formId));
    if (!serialized) return null;
    const parsed: unknown = JSON.parse(serialized);
    const progress = migrateProgress(parsed);
    if (!progress || progress.formId !== formId) return null;
    return progress;
  } catch {
    return null;
  }
}

export function clearProgress(formId: string): boolean {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.removeItem(getProgressKey(formId));
    return true;
  } catch {
    return false;
  }
}

export function hasSavedProgress(formId: string): boolean {
  return loadProgress(formId) !== null;
}
