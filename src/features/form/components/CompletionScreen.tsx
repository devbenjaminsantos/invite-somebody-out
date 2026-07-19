import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';

type CompletionScreenProps = { name: string; onClear: () => boolean };

export function CompletionScreen({ name, onClear }: CompletionScreenProps) {
  const [cleared, setCleared] = useState(false);
  return (
    <main className="mx-auto flex min-h-[100dvh] w-full max-w-2xl items-center px-4 py-8 sm:px-6">
      <Card className="w-full px-6 py-12 text-center sm:px-12 sm:py-16">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-moss-100 text-moss-700">
          <Check size={30} strokeWidth={2.5} />
        </span>
        <p className="mt-7 text-xs font-bold uppercase tracking-[0.18em] text-apricot">
          Conversa concluída
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-ink">
          Obrigado{name ? `, ${name}` : ''}.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 text-slate-600">
          Cada resposta ajuda a criar espaço para conversas mais atentas e verdadeiras.
        </p>
        <div className="mx-auto mt-9 max-w-sm border-t border-moss-900/10 pt-6">
          {cleared ? (
            <p className="text-sm font-medium text-moss-700" role="status">
              Dados locais removidos deste dispositivo.
            </p>
          ) : (
            <Button
              variant="ghost"
              className="gap-2 text-slate-600"
              onClick={() => setCleared(onClear())}
            >
              <Trash2 size={16} /> Limpar dados locais
            </Button>
          )}
        </div>
      </Card>
    </main>
  );
}
