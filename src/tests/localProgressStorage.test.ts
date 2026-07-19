import { beforeEach, describe, expect, it } from 'vitest';
import type { LocalFormProgress } from '../features/form/types/form';
import {
  clearProgress,
  getProgressKey,
  loadProgress,
  saveProgress,
} from '../services/localProgressStorage';

const progress: LocalFormProgress = {
  version: 1,
  formId: 'demo',
  respondentName: 'Ana',
  currentQuestionIndex: 3,
  answers: { welcome: 'listen' },
  startedAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:05:00.000Z',
  completed: false,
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
});
