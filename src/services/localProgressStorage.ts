import { z } from 'zod';
import type { LocalFormProgress } from '../features/form/types/form';

export const LOCAL_PROGRESS_VERSION = 1;
const KEY_PREFIX = 'know-someone:form-progress:';

const progressSchema = z.object({
  version: z.literal(LOCAL_PROGRESS_VERSION),
  formId: z.string().min(1),
  respondentName: z.string().optional(),
  currentQuestionIndex: z.number().int().nonnegative(),
  answers: z.record(z.string(), z.unknown()),
  startedAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  completed: z.boolean(),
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

export function getProgressKey(formId: string): string {
  return `${KEY_PREFIX}${formId}`;
}

export function saveProgress(progress: LocalFormProgress): boolean {
  const storage = getStorage();
  if (!storage) return false;

  try {
    storage.setItem(getProgressKey(progress.formId), JSON.stringify(progress));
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
    const result = progressSchema.safeParse(parsed);
    if (!result.success || result.data.formId !== formId) return null;
    return result.data;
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
