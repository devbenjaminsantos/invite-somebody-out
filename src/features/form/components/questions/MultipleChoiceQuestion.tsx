import { OptionCard } from './OptionCard';
import type { QuestionComponentProps } from './types';

export function MultipleChoiceQuestion({
  question,
  value,
  onChange,
  error,
}: QuestionComponentProps) {
  const selected = Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
  const max = question.config?.maxSelections;

  const toggle = (optionId: string) => {
    if (selected.includes(optionId)) {
      onChange(selected.filter((id) => id !== optionId));
    } else if (!max || selected.length < max) {
      onChange([...selected, optionId]);
    }
  };

  return (
    <fieldset aria-describedby={error ? 'answer-error selection-help' : 'selection-help'}>
      <legend className="sr-only">{question.title}</legend>
      <p id="selection-help" className="mb-3 text-xs font-medium text-slate-500">
        {selected.length} {selected.length === 1 ? 'selecionada' : 'selecionadas'}
        {max ? ` de ${max}` : ''}
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {question.options?.map((option) => {
          const checked = selected.includes(option.id);
          return (
            <OptionCard
              key={option.id}
              checked={checked}
              input={
                <input
                  type="checkbox"
                  value={option.id}
                  checked={checked}
                  disabled={!checked && Boolean(max && selected.length >= max)}
                  onChange={() => toggle(option.id)}
                />
              }
            >
              {option.label}
            </OptionCard>
          );
        })}
      </div>
    </fieldset>
  );
}
