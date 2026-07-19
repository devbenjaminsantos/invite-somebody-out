import { ArrowRight, Clock3, LockKeyhole, Sparkles } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { TextField } from '../../../components/ui/TextField';
import type { PublicForm } from '../types/form';

type FormIntroProps = {
  form: PublicForm;
  name: string;
  onNameChange: (name: string) => void;
  onStart: () => void;
};

export function FormIntro({ form, name, onNameChange, onStart }: FormIntroProps) {
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-2xl items-center px-4 py-8 sm:px-6">
      <Card className="w-full overflow-hidden">
        <div className="relative bg-moss-900 px-6 pb-10 pt-8 text-white sm:px-10">
          <div className="absolute -right-12 -top-12 size-44 rounded-full border border-white/10" />
          <div className="absolute -right-2 top-6 size-24 rounded-full border border-white/10" />
          <div className="mb-16 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-moss-100">
            <span className="flex size-8 items-center justify-center rounded-full bg-white/10">
              <Sparkles size={15} />
            </span>
            Conhecer melhor alguém
          </div>
          <p className="mb-3 text-sm font-medium text-moss-100">
            Uma conversa em {form.questions.length} passos
          </p>
          <h1 className="max-w-lg font-display text-4xl leading-[1.08] sm:text-5xl">
            {form.title}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-moss-100">
            {form.description}
          </p>
          <div className="mt-7 flex gap-5 text-xs text-moss-100">
            <span className="flex items-center gap-2">
              <Clock3 size={15} /> cerca de {form.estimatedMinutes} min
            </span>
            <span className="flex items-center gap-2">
              <LockKeyhole size={15} /> salvo neste aparelho
            </span>
          </div>
        </div>
        <div className="px-6 py-7 sm:px-10 sm:py-9">
          <label
            htmlFor="respondent-name"
            className="mb-2 block text-sm font-semibold text-ink"
          >
            Como podemos te chamar?{' '}
            <span className="font-normal text-slate-500">(opcional)</span>
          </label>
          <TextField
            id="respondent-name"
            autoComplete="name"
            value={name}
            placeholder="Seu primeiro nome"
            maxLength={60}
            onChange={(event) => onNameChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onStart();
            }}
          />
          <Button fullWidth className="mt-5 gap-2" onClick={onStart}>
            Começar a conversa <ArrowRight size={18} />
          </Button>
          <p className="mt-4 text-center text-xs leading-5 text-slate-500">
            Suas respostas ficam neste dispositivo. Você pode sair e continuar depois.
          </p>
        </div>
      </Card>
    </main>
  );
}
