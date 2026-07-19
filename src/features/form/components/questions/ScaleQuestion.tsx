import type { QuestionComponentProps } from './types';

export function ScaleQuestion({
  question,
  value,
  onChange,
  error,
}: QuestionComponentProps) {
  const min = question.config?.min ?? 1;
  const max = question.config?.max ?? 5;
  const values = Array.from({ length: max - min + 1 }, (_, index) => min + index);
  return (
    <fieldset aria-describedby={error ? 'answer-error scale-labels' : 'scale-labels'}>
      <legend className="sr-only">{question.title}</legend>
      <div className="grid grid-cols-5 gap-2">
        {values.map((number) => (
          <label key={number} className="cursor-pointer">
            <input
              className="peer sr-only"
              type="radio"
              name={question.id}
              value={number}
              checked={value === number}
              onChange={() => onChange(number)}
            />
            <span className="flex aspect-square min-h-12 items-center justify-center rounded-2xl border border-moss-900/10 bg-white text-base font-bold text-moss-700 transition-colors peer-checked:border-moss-600 peer-checked:bg-moss-600 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-moss-500/20">
              {number}
            </span>
          </label>
        ))}
      </div>
      <div
        id="scale-labels"
        className="mt-3 flex justify-between text-xs font-medium text-slate-500"
      >
        <span>{question.config?.minLabel}</span>
        <span>{question.config?.maxLabel}</span>
      </div>
    </fieldset>
  );
}
