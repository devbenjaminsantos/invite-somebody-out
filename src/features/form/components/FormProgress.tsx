import { ProgressBar } from '../../../components/ui/ProgressBar';

type FormProgressProps = { current: number; total: number; sectionTitle: string };

export function FormProgress({ current, total, sectionTitle }: FormProgressProps) {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pt-5 sm:px-6 sm:pt-7">
      <ProgressBar value={(current / total) * 100} label={`${current} de ${total}`} />
      <p className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.16em] text-moss-600">
        {sectionTitle}
      </p>
    </div>
  );
}
