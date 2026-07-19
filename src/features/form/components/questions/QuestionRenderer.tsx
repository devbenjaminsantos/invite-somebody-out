import type { QuestionComponentProps } from './types';
import { BinaryChoiceQuestion } from './BinaryChoiceQuestion';
import { LongTextQuestion } from './LongTextQuestion';
import { MultipleChoiceQuestion } from './MultipleChoiceQuestion';
import { ScaleQuestion } from './ScaleQuestion';
import { ShortTextQuestion } from './ShortTextQuestion';
import { SingleChoiceQuestion } from './SingleChoiceQuestion';

export function QuestionRenderer(props: QuestionComponentProps) {
  switch (props.question.type) {
    case 'single-choice':
      return <SingleChoiceQuestion {...props} />;
    case 'multiple-choice':
      return <MultipleChoiceQuestion {...props} />;
    case 'scale':
      return <ScaleQuestion {...props} />;
    case 'short-text':
      return <ShortTextQuestion {...props} />;
    case 'long-text':
      return <LongTextQuestion {...props} />;
    case 'binary-choice':
      return <BinaryChoiceQuestion {...props} />;
  }
}
