import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

type QuestionNavigationProps = {
  isLast: boolean;
  isSubmitting: boolean;
  onBack: () => void;
};

export function QuestionNavigation({
  isLast,
  isSubmitting,
  onBack,
}: QuestionNavigationProps) {
  return (
    <footer className="sticky bottom-0 z-10 border-t border-moss-900/5 bg-sand/95 px-4 py-3 backdrop-blur sm:px-6">
      <div className="mx-auto flex w-full max-w-2xl gap-3">
        <Button
          type="button"
          variant="secondary"
          className="shrink-0 gap-2"
          onClick={onBack}
        >
          <ArrowLeft size={17} />{' '}
          <span className="hidden min-[390px]:inline">Voltar</span>
        </Button>
        <Button type="submit" fullWidth disabled={isSubmitting} className="gap-2">
          {isSubmitting ? 'Finalizando…' : isLast ? 'Finalizar' : 'Continuar'}
          {isLast ? <Check size={18} /> : <ArrowRight size={18} />}
        </Button>
      </div>
    </footer>
  );
}
