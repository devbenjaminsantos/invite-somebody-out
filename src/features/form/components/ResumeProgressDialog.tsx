import { History, RotateCcw } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';

type ResumeProgressDialogProps = { onContinue: () => void; onRestart: () => void };

export function ResumeProgressDialog({
  onContinue,
  onRestart,
}: ResumeProgressDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-moss-900/50 p-3 backdrop-blur-sm sm:items-center"
      role="presentation"
    >
      <Card
        className="w-full max-w-md p-6 sm:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
        aria-describedby="resume-description"
      >
        <span className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-moss-100 text-moss-700">
          <History size={22} />
        </span>
        <h2 id="resume-title" className="font-display text-2xl text-ink">
          Encontramos um progresso salvo
        </h2>
        <p id="resume-description" className="mt-2 text-sm leading-6 text-slate-600">
          Você começou esta conversa neste dispositivo. Quer seguir de onde parou?
        </p>
        <div className="mt-7 space-y-3">
          <Button fullWidth onClick={onContinue}>
            Continuar de onde parei
          </Button>
          <Button fullWidth variant="ghost" className="gap-2" onClick={onRestart}>
            <RotateCcw size={16} /> Começar novamente
          </Button>
        </div>
      </Card>
    </div>
  );
}
