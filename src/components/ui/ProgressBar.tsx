type ProgressBarProps = { value: number; label: string };

export function ProgressBar({ value, label }: ProgressBarProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-moss-700">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-moss-100"
        role="progressbar"
        aria-label="Progresso do formulário"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
      >
        <div
          className="h-full rounded-full bg-apricot transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
