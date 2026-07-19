import type { Question } from '../../types/form';

export type QuestionComponentProps = {
  question: Question;
  value: unknown;
  onChange: (value: unknown) => void;
  error?: string;
};
