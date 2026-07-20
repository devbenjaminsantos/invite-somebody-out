import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { PublicForm, LocalFormProgress, SubmissionSyncStatus } from '../types/form';
import { getAnswerSchema } from '../schemas/answerSchemas';
import {
  clearProgress,
  loadProgress,
  LOCAL_PROGRESS_VERSION,
  saveProgress,
} from '../../../services/localProgressStorage';
import { responseRepository } from '../../../services/responseRepository';
import { createSubmissionId } from '../../../utils/createSubmissionId';

type AnswerFormValues = { answer: unknown };
type SessionPhase = 'intro' | 'questions' | 'completed';
type RecoveryState = 'pending' | 'ready';

export function useFormSession(form: PublicForm) {
  const savedProgress = useMemo(() => loadProgress(form.id), [form.id]);
  const [recoveryState, setRecoveryState] = useState<RecoveryState>(
    savedProgress ? 'pending' : 'ready',
  );
  const [respondentName, setRespondentNameState] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [phase, setPhase] = useState<SessionPhase>('intro');
  const [hasStarted, setHasStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SubmissionSyncStatus>('pending');
  const [completedAt, setCompletedAt] = useState<string>();
  const [syncedAt, setSyncedAt] = useState<string>();
  const [lastSyncError, setLastSyncError] = useState<string>();
  const startedAt = useRef(new Date().toISOString());
  const submissionId = useRef(createSubmissionId());

  const answerForm = useForm<AnswerFormValues>({
    defaultValues: { answer: undefined },
    mode: 'onSubmit',
  });

  const currentQuestion = form.questions[currentQuestionIndex];
  const currentSection = form.sections.find(
    (section) => section.id === currentQuestion?.sectionId,
  );

  useEffect(() => {
    if (!currentQuestion) return;
    answerForm.reset({ answer: answers[currentQuestion.id] });
  }, [answerForm, answers, currentQuestion]);

  const persist = useCallback(
    (overrides: Partial<LocalFormProgress> = {}) => {
      if (recoveryState !== 'ready' || !hasStarted) return;
      const now = new Date().toISOString();
      saveProgress({
        version: LOCAL_PROGRESS_VERSION,
        formId: form.id,
        respondentName: respondentName.trim() || undefined,
        currentQuestionIndex,
        answers,
        startedAt: startedAt.current,
        updatedAt: now,
        completed: phase === 'completed',
        completedAt,
        submissionId: submissionId.current,
        syncStatus,
        syncedAt,
        lastSyncError,
        ...overrides,
      });
    },
    [
      answers,
      currentQuestionIndex,
      form.id,
      hasStarted,
      completedAt,
      lastSyncError,
      phase,
      recoveryState,
      respondentName,
      syncedAt,
      syncStatus,
    ],
  );

  useEffect(() => {
    persist();
  }, [persist]);

  const setRespondentName = (name: string) => {
    setRespondentNameState(name);
    if (name.length > 0) setHasStarted(true);
  };

  const startQuestions = () => {
    setHasStarted(true);
    setPhase('questions');
  };

  const continueSavedProgress = () => {
    if (!savedProgress) return;
    startedAt.current = savedProgress.startedAt;
    submissionId.current = savedProgress.submissionId;
    setRespondentNameState(savedProgress.respondentName ?? '');
    setAnswers(savedProgress.answers);
    setCurrentQuestionIndex(
      Math.min(savedProgress.currentQuestionIndex, form.questions.length - 1),
    );
    setPhase(savedProgress.completed ? 'completed' : 'questions');
    setCompletedAt(savedProgress.completedAt);
    setSyncStatus(savedProgress.syncStatus);
    setSyncedAt(savedProgress.syncedAt);
    setLastSyncError(savedProgress.lastSyncError);
    setHasStarted(true);
    setRecoveryState('ready');
  };

  const startOver = () => {
    clearProgress(form.id);
    startedAt.current = new Date().toISOString();
    submissionId.current = createSubmissionId();
    setRespondentNameState('');
    setAnswers({});
    setCurrentQuestionIndex(0);
    setPhase('intro');
    setCompletedAt(undefined);
    setSyncStatus('pending');
    setSyncedAt(undefined);
    setLastSyncError(undefined);
    setHasStarted(false);
    setRecoveryState('ready');
  };

  const setCurrentAnswer = (answer: unknown) => {
    if (!currentQuestion) return;
    answerForm.setValue('answer', answer, { shouldDirty: true, shouldValidate: false });
    answerForm.clearErrors('answer');
    setAnswers((current) => ({ ...current, [currentQuestion.id]: answer }));
  };

  const goBack = () => {
    const answer = answerForm.getValues('answer');
    if (currentQuestion && answer !== undefined) {
      setAnswers((current) => ({ ...current, [currentQuestion.id]: answer }));
    }
    if (currentQuestionIndex === 0) {
      setPhase('intro');
      return;
    }
    setCurrentQuestionIndex((index) => index - 1);
  };

  const validateCurrentAnswer = (): boolean => {
    if (!currentQuestion) return false;
    const answer = answerForm.getValues('answer');
    const result = getAnswerSchema(currentQuestion).safeParse(answer);
    if (!result.success) {
      answerForm.setError('answer', {
        type: 'validation',
        message: result.error.issues[0]?.message ?? 'Revise esta resposta.',
      });
      requestAnimationFrame(() => document.getElementById('answer-area')?.focus());
      return false;
    }
    setAnswers((current) => ({ ...current, [currentQuestion.id]: result.data }));
    return true;
  };

  const syncCompletedSubmission = async (
    submissionAnswers: Record<string, unknown>,
    submissionCompletedAt: string,
  ): Promise<void> => {
    setIsSubmitting(true);
    setSyncStatus('pending');
    setLastSyncError(undefined);
    saveProgress({
      version: LOCAL_PROGRESS_VERSION,
      formId: form.id,
      respondentName: respondentName.trim() || undefined,
      currentQuestionIndex,
      answers: submissionAnswers,
      startedAt: startedAt.current,
      updatedAt: new Date().toISOString(),
      completed: true,
      completedAt: submissionCompletedAt,
      submissionId: submissionId.current,
      syncStatus: 'pending',
    });

    try {
      await responseRepository.submit({
        formId: form.id,
        respondentName: respondentName.trim() || undefined,
        answers: submissionAnswers,
        startedAt: startedAt.current,
        completedAt: submissionCompletedAt,
        clientSubmissionId: submissionId.current,
      });
      const synchronizedAt = new Date().toISOString();
      setSyncStatus('synced');
      setSyncedAt(synchronizedAt);
      saveProgress({
        version: LOCAL_PROGRESS_VERSION,
        formId: form.id,
        respondentName: respondentName.trim() || undefined,
        currentQuestionIndex,
        answers: submissionAnswers,
        startedAt: startedAt.current,
        updatedAt: synchronizedAt,
        completed: true,
        completedAt: submissionCompletedAt,
        submissionId: submissionId.current,
        syncStatus: 'synced',
        syncedAt: synchronizedAt,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message.slice(0, 240) : 'Falha desconhecida.';
      setSyncStatus('failed');
      setSyncedAt(undefined);
      setLastSyncError(message);
      saveProgress({
        version: LOCAL_PROGRESS_VERSION,
        formId: form.id,
        respondentName: respondentName.trim() || undefined,
        currentQuestionIndex,
        answers: submissionAnswers,
        startedAt: startedAt.current,
        updatedAt: new Date().toISOString(),
        completed: true,
        completedAt: submissionCompletedAt,
        submissionId: submissionId.current,
        syncStatus: 'failed',
        lastSyncError: message,
      });
    } finally {
      setPhase('completed');
      setIsSubmitting(false);
    }
  };

  const goNext = async (): Promise<boolean> => {
    if (!validateCurrentAnswer()) return false;
    if (currentQuestionIndex < form.questions.length - 1) {
      setCurrentQuestionIndex((index) => index + 1);
      return true;
    }

    const finalAnswers = {
      ...answers,
      ...(currentQuestion
        ? { [currentQuestion.id]: answerForm.getValues('answer') }
        : {}),
    };
    const finishedAt = new Date().toISOString();
    setAnswers(finalAnswers);
    setCompletedAt(finishedAt);
    await syncCompletedSubmission(finalAnswers, finishedAt);
    return true;
  };

  const retrySync = async (): Promise<void> => {
    if (!completedAt || isSubmitting) return;
    await syncCompletedSubmission(answers, completedAt);
  };

  const clearCompletedProgress = () => clearProgress(form.id);

  return {
    answerForm,
    answers,
    clearCompletedProgress,
    continueSavedProgress,
    currentQuestion,
    currentQuestionIndex,
    currentSection,
    goBack,
    goNext,
    hasSavedProgress: recoveryState === 'pending',
    isLastQuestion: currentQuestionIndex === form.questions.length - 1,
    isSubmitting,
    lastSyncError,
    phase,
    respondentName,
    retrySync,
    setCurrentAnswer,
    setRespondentName,
    startOver,
    startQuestions,
    syncStatus,
    totalQuestions: form.questions.length,
  };
}
