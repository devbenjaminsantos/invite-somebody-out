import type { QuestionComponentProps } from './types';

export function BinaryChoiceQuestion({
  question,
  value,
  onChange,
  error,
}: QuestionComponentProps) {
  return (
    <fieldset aria-describedby={error ? 'answer-error' : undefined}>
      <legend className="sr-only">{question.title}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {question.options?.map((option, index) => {
          const checked = value === option.id;
          return (
            <label key={option.id} className="cursor-pointer">
              <input
                className="peer sr-only"
                type="radio"
                name={question.id}
                value={option.id}
                checked={checked}
                onChange={() => onChange(option.id)}
              />
              <span className="flex min-h-32 flex-col rounded-3xl border border-moss-900/10 bg-white p-5 transition-colors peer-checked:border-moss-600 peer-checked:bg-moss-50 peer-focus-visible:ring-4 peer-focus-visible:ring-moss-500/20">
                <span className="mb-4 text-2xl" aria-hidden="true">
                  {index === 0 ? '☕' : '✦'}
                </span>
                <span className="font-semibold text-moss-900">{option.label}</span>
                {option.description && (
                  <span className="mt-1 text-sm leading-5 text-slate-600">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
