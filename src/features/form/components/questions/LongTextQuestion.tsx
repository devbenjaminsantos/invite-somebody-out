import { TextArea } from '../../../../components/ui/TextArea';
import type { QuestionComponentProps } from './types';

export function LongTextQuestion({
  question,
  value,
  onChange,
  error,
}: QuestionComponentProps) {
  const text = typeof value === 'string' ? value : '';
  const max = question.config?.max ?? 500;
  return (
    <div>
      <label className="sr-only" htmlFor={`answer-${question.id}`}>
        {question.title}
      </label>
      <TextArea
        id={`answer-${question.id}`}
        rows={6}
        value={text}
        maxLength={max}
        placeholder={question.config?.placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'answer-error text-count' : 'text-count'}
        onChange={(event) => onChange(event.target.value)}
      />
      <p
        id="text-count"
        className="mt-2 text-right text-xs text-slate-500"
        aria-live="polite"
      >
        {text.length}/{max}
      </p>
    </div>
  );
}
