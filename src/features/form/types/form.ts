export type QuestionType =
  | 'single-choice'
  | 'multiple-choice'
  | 'scale'
  | 'short-text'
  | 'long-text'
  | 'binary-choice';

export type QuestionOption = {
  id: string;
  label: string;
  description?: string;
};

export type QuestionConfig = {
  min?: number;
  max?: number;
  minSelections?: number;
  maxSelections?: number;
  minLabel?: string;
  maxLabel?: string;
  placeholder?: string;
};

export type Question = {
  id: string;
  sectionId: string;
  type: QuestionType;
  title: string;
  description?: string;
  required: boolean;
  position: number;
  options?: QuestionOption[];
  config?: QuestionConfig;
};

export type FormSection = {
  id: string;
  title: string;
  eyebrow: string;
};

export type PublicForm = {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  sections: FormSection[];
  questions: Question[];
};

export type SubmissionSyncStatus = 'pending' | 'synced' | 'failed';

export type LocalFormProgress = {
  version: number;
  formId: string;
  respondentName?: string;
  currentQuestionIndex: number;
  answers: Record<string, unknown>;
  startedAt: string;
  updatedAt: string;
  completed: boolean;
  completedAt?: string;
  submissionId: string;
  syncStatus: SubmissionSyncStatus;
  syncedAt?: string;
  lastSyncError?: string;
};

export type FormSubmission = {
  formId: string;
  respondentName?: string;
  answers: Record<string, unknown>;
  startedAt: string;
  completedAt: string;
  clientSubmissionId: string;
};
