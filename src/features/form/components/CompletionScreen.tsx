import { Check, CloudUpload, RefreshCw, Trash2, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import type { SubmissionSyncStatus } from '../types/form';

type CompletionScreenProps = {
  name: string;
  syncStatus: SubmissionSyncStatus;
  isSubmitting: boolean;
  onRetry: () => Promise<void>;
  onClear: () => boolean;
};

export function CompletionScreen({
  name,
  syncStatus,
  isSubmitting,
  onRetry,
  onClear,
}: CompletionScreenProps) {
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
        <div
          className={`mx-auto mt-7 flex max-w-sm items-start gap-3 rounded-2xl p-4 text-left ${
            syncStatus === 'synced'
              ? 'bg-moss-50 text-moss-900'
              : syncStatus === 'failed'
                ? 'bg-amber-50 text-amber-950'
                : 'bg-slate-100 text-slate-700'
          }`}
          role="status"
          aria-live="polite"
        >
          {syncStatus === 'synced' ? (
            <CloudUpload className="mt-0.5 shrink-0" size={20} />
          ) : syncStatus === 'failed' ? (
            <WifiOff className="mt-0.5 shrink-0" size={20} />
          ) : (
            <RefreshCw
              className={`mt-0.5 shrink-0 ${isSubmitting ? 'animate-spin motion-reduce:animate-none' : ''}`}
              size={20}
            />
          )}
          <div>
            <p className="text-sm font-semibold">
              {syncStatus === 'synced'
                ? 'Respostas sincronizadas'
                : syncStatus === 'failed'
                  ? 'Salvas neste dispositivo'
                  : isSubmitting
                    ? 'Sincronizando respostas…'
                    : 'Sincronização pendente'}
            </p>
            {syncStatus !== 'synced' && (
              <p className="mt-1 text-xs leading-5 opacity-80">
                Suas respostas estão seguras aqui. Você pode tentar enviá-las novamente.
              </p>
            )}
          </div>
        </div>
        {syncStatus !== 'synced' && (
          <Button
            variant="secondary"
            className="mt-4 gap-2"
            disabled={isSubmitting}
            onClick={() => void onRetry()}
          >
            <RefreshCw size={16} />
            {isSubmitting ? 'Tentando novamente…' : 'Tentar sincronizar novamente'}
          </Button>
        )}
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
