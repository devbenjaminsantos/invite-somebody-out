import { useEffect, useState } from 'react';
import { useWatch } from 'react-hook-form';
import { Navigate, useParams } from 'react-router-dom';
import type { PublicForm } from '../types/form';
import { formRepository } from '../../../services/formRepository';
import { FormIntro } from '../components/FormIntro';
import { FormProgress } from '../components/FormProgress';
import { QuestionNavigation } from '../components/QuestionNavigation';
import { ResumeProgressDialog } from '../components/ResumeProgressDialog';
import { CompletionScreen } from '../components/CompletionScreen';
import { QuestionRenderer } from '../components/questions/QuestionRenderer';
import { useFormSession } from '../hooks/useFormSession';

export function PublicFormPage() {
  const { formId = '' } = useParams();
  const [form, setForm] = useState<PublicForm | null | undefined>(undefined);

  useEffect(() => {
    void formRepository.getPublicForm(formId).then(setForm);
  }, [formId]);

  if (form === undefined) {
    return (
      <main className="flex min-h-[100dvh] items-center justify-center text-sm text-moss-700">
        Preparando a conversa…
      </main>
    );
  }
  if (form === null) return <Navigate to="/form/demo" replace />;
  return <FormExperience form={form} />;
}

function FormExperience({ form }: { form: PublicForm }) {
  const session = useFormSession(form);
  const currentValue = useWatch({ control: session.answerForm.control, name: 'answer' });
  const error = session.answerForm.formState.errors.answer?.message;

  if (session.phase === 'completed') {
    return (
      <CompletionScreen
        name={session.respondentName}
        syncStatus={session.syncStatus}
        isSubmitting={session.isSubmitting}
        onRetry={session.retrySync}
        onClear={session.clearCompletedProgress}
      />
    );
  }

  return (
    <>
      {session.phase === 'intro' ? (
        <FormIntro
          form={form}
          name={session.respondentName}
          onNameChange={session.setRespondentName}
          onStart={session.startQuestions}
        />
      ) : session.currentQuestion ? (
        <form
          className="flex min-h-[100dvh] flex-col"
          onSubmit={(event) => {
            event.preventDefault();
            void session.goNext();
          }}
          noValidate
        >
          <FormProgress
            current={session.currentQuestionIndex + 1}
            total={session.totalQuestions}
          />
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-5 py-8 sm:px-6 sm:py-12">
            <section
              id="answer-area"
              tabIndex={-1}
              aria-labelledby="question-title"
              className="rounded-[2rem] border border-white/70 bg-white/75 px-5 py-7 shadow-card outline-none focus-visible:ring-4 focus-visible:ring-moss-500/20 sm:px-9 sm:py-10"
            >
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-apricot">
                {session.respondentName || 'Sobre você'}
              </p>
              <h1
                id="question-title"
                className="font-display text-[1.75rem] leading-tight text-ink sm:text-4xl"
              >
                {session.currentQuestion.title}
              </h1>
              {session.currentQuestion.description && (
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {session.currentQuestion.description}
                </p>
              )}
              <div className="mt-7">
                <QuestionRenderer
                  question={session.currentQuestion}
                  value={currentValue}
                  onChange={session.setCurrentAnswer}
                  error={typeof error === 'string' ? error : undefined}
                />
                {typeof error === 'string' && (
                  <p
                    id="answer-error"
                    className="mt-3 text-sm font-semibold text-red-700"
                    role="alert"
                  >
                    {error}
                  </p>
                )}
              </div>
            </section>
          </main>
          <QuestionNavigation
            isLast={session.isLastQuestion}
            isSubmitting={session.isSubmitting}
            onBack={session.goBack}
          />
        </form>
      ) : null}
      {session.hasSavedProgress && (
        <ResumeProgressDialog
          onContinue={session.continueSavedProgress}
          onRestart={session.startOver}
        />
      )}
    </>
  );
}
