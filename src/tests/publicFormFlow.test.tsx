import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { PublicFormPage } from '../features/form/pages/PublicFormPage';
import {
  getProgressKey,
  loadProgress,
  saveProgress,
} from '../services/localProgressStorage';
import type { LocalFormProgress } from '../features/form/types/form';

function renderDemo() {
  render(
    <MemoryRouter initialEntries={['/form/demo']}>
      <Routes>
        <Route path="/form/:formId" element={<PublicFormPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function savedProgress(overrides: Partial<LocalFormProgress> = {}): LocalFormProgress {
  return {
    version: 1,
    formId: 'demo',
    respondentName: 'Bia',
    currentQuestionIndex: 4,
    answers: {
      'welcome-style': 'listen',
      remembered: 'Uma mensagem inesperada',
      'conflict-time': 'later',
      'trust-traits': ['consistency'],
      planning: 3,
    },
    startedAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:05:00.000Z',
    completed: false,
    ...overrides,
  };
}

describe('fluxo público do formulário', () => {
  it('impede avanço sem resposta obrigatória e avança com resposta válida', async () => {
    const user = userEvent.setup();
    renderDemo();
    await user.click(await screen.findByRole('button', { name: /começar a conversa/i }));
    await user.click(screen.getByRole('button', { name: /continuar/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /resposta para continuar/i,
    );
    await user.click(screen.getByLabelText(/ouvindo sem tentar resolver/i));
    await user.click(screen.getByRole('button', { name: /continuar/i }));
    expect(
      await screen.findByRole('heading', { name: /realmente lembrado/i }),
    ).toBeInTheDocument();
  });

  it('restaura nome, respostas e pergunta atual', async () => {
    const user = userEvent.setup();
    saveProgress(savedProgress());
    renderDemo();
    await user.click(
      await screen.findByRole('button', { name: /continuar de onde parei/i }),
    );
    expect(
      await screen.findByRole('heading', { name: /planejar as coisas/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('3')).toBeChecked();
  });

  it('começa novamente e remove a sessão anterior', async () => {
    const user = userEvent.setup();
    saveProgress(savedProgress());
    renderDemo();
    await user.click(await screen.findByRole('button', { name: /começar novamente/i }));
    expect(
      await screen.findByRole('heading', { name: /um pouco mais sobre você/i }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(getProgressKey('demo'))).toBeNull();
  });

  it('conclui o último passo e mantém o estado final salvo', async () => {
    const user = userEvent.setup();
    saveProgress(
      savedProgress({
        currentQuestionIndex: 7,
        answers: {
          ...savedProgress().answers,
          'most-myself': 'estou criando alguma coisa',
          distance: '',
        },
      }),
    );
    renderDemo();
    await user.click(
      await screen.findByRole('button', { name: /continuar de onde parei/i }),
    );
    await user.click(await screen.findByLabelText(/uma noite tranquila/i));
    await user.click(screen.getByRole('button', { name: /finalizar/i }));
    expect(
      await screen.findByRole('heading', { name: /obrigado, bia/i }),
    ).toBeInTheDocument();
    await waitFor(() => expect(loadProgress('demo')?.completed).toBe(true));
  });
});
