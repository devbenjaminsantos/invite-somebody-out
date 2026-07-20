import { beforeEach, describe, expect, it } from 'vitest';
import type { LocalFormProgress } from '../features/form/types/form';
import {
  clearProgress,
  getProgressKey,
  loadProgress,
  saveProgress,
} from '../services/localProgressStorage';

const progress: LocalFormProgress = {
  version: 2,
  formId: 'demo',
  respondentName: 'Ana',
  currentQuestionIndex: 3,
  answers: { welcome: 'listen' },
  startedAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:05:00.000Z',
  completed: false,
  submissionId: '11111111-1111-4111-8111-111111111111',
  syncStatus: 'pending',
};

describe('localProgressStorage', () => {
  beforeEach(() => window.localStorage.clear());

  it('salva e carrega um progresso válido', () => {
    expect(saveProgress(progress)).toBe(true);
    expect(loadProgress('demo')).toEqual(progress);
  });

  it('limpa apenas o formulário informado', () => {
    saveProgress(progress);
    expect(clearProgress('demo')).toBe(true);
    expect(loadProgress('demo')).toBeNull();
  });

  it('ignora JSON inválido sem lançar erro', () => {
    window.localStorage.setItem(getProgressKey('demo'), '{invalid');
    expect(loadProgress('demo')).toBeNull();
  });

  it('ignora versões incompatíveis', () => {
    window.localStorage.setItem(
      getProgressKey('demo'),
      JSON.stringify({ ...progress, version: 0 }),
    );
    expect(loadProgress('demo')).toBeNull();
  });

  it('migra progresso da versão 1 sem perder respostas', () => {
    const legacyProgress = {
      ...progress,
      version: 1,
      submissionId: undefined,
      syncStatus: undefined,
    };
    window.localStorage.setItem(getProgressKey('demo'), JSON.stringify(legacyProgress));

    const migrated = loadProgress('demo');
    expect(migrated).toMatchObject({
      version: 2,
      answers: progress.answers,
      syncStatus: 'pending',
    });
    expect(migrated?.submissionId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
