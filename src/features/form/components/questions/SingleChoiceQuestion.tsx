import { OptionCard } from './OptionCard';
import type { QuestionComponentProps } from './types';

export function SingleChoiceQuestion({
  question,
  value,
  onChange,
  error,
}: QuestionComponentProps) {
  const selected = typeof value === 'string' ? value : '';
  return (
    <fieldset aria-describedby={error ? 'answer-error' : undefined}>
      <legend className="sr-only">{question.title}</legend>
      <div className="space-y-3">
        {question.options?.map((option) => (
          <OptionCard
            key={option.id}
            checked={selected === option.id}
            description={option.description}
            input={
              <input
                type="radio"
                name={question.id}
                value={option.id}
                checked={selected === option.id}
                onChange={() => onChange(option.id)}
              />
            }
          >
            {option.label}
          </OptionCard>
        ))}
      </div>
    </fieldset>
  );
}
