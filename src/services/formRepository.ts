import { z } from 'zod';
import { demoForm } from '../features/form/data/demoForm';
import type { PublicForm, QuestionConfig } from '../features/form/types/form';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface FormRepository {
  getPublicForm(formId: string): Promise<PublicForm | null>;
}

const formRowSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  estimated_minutes: z.number().int().positive(),
});

const sectionRowSchema = z.object({
  id: z.string(),
  title: z.string(),
  eyebrow: z.string(),
  position: z.number().int(),
});

const questionRowSchema = z.object({
  id: z.string(),
  section_id: z.string(),
  type: z.enum([
    'single-choice',
    'multiple-choice',
    'scale',
    'short-text',
    'long-text',
    'binary-choice',
  ]),
  title: z.string(),
  description: z.string().nullable(),
  required: z.boolean(),
  position: z.number().int(),
  config: z.record(z.string(), z.unknown()),
});

const optionRowSchema = z.object({
  id: z.string(),
  question_id: z.string(),
  label: z.string(),
  description: z.string().nullable(),
  position: z.number().int(),
});

class MockFormRepository implements FormRepository {
  async getPublicForm(formId: string): Promise<PublicForm | null> {
    return formId === demoForm.id ? demoForm : null;
  }
}

class SupabaseFormRepository implements FormRepository {
  async getPublicForm(formId: string): Promise<PublicForm | null> {
    if (!supabase) return null;

    const { data: formData, error: formError } = await supabase
      .from('forms')
      .select('id,title,description,estimated_minutes')
      .eq('id', formId)
      .eq('status', 'published')
      .maybeSingle();

    if (formError) throw formError;
    if (!formData) return null;
    const form = formRowSchema.parse(formData);

    const [sectionsResult, questionsResult] = await Promise.all([
      supabase
        .from('form_sections')
        .select('id,title,eyebrow,position')
        .eq('form_id', formId)
        .order('position'),
      supabase
        .from('questions')
        .select('id,section_id,type,title,description,required,position,config')
        .eq('form_id', formId)
        .order('position'),
    ]);

    if (sectionsResult.error) throw sectionsResult.error;
    if (questionsResult.error) throw questionsResult.error;

    const sections = z.array(sectionRowSchema).parse(sectionsResult.data);
    const questions = z.array(questionRowSchema).parse(questionsResult.data);
    const questionIds = questions.map((question) => question.id);

    const options = questionIds.length
      ? await supabase
          .from('question_options')
          .select('id,question_id,label,description,position')
          .in('question_id', questionIds)
          .order('position')
      : { data: [], error: null };

    if (options.error) throw options.error;
    const optionRows = z.array(optionRowSchema).parse(options.data);

    return {
      id: form.id,
      title: form.title,
      description: form.description,
      estimatedMinutes: form.estimated_minutes,
      sections: sections.map((section) => ({
        id: section.id,
        title: section.title,
        eyebrow: section.eyebrow,
      })),
      questions: questions.map((question) => ({
        id: question.id,
        sectionId: question.section_id,
        type: question.type,
        title: question.title,
        description: question.description ?? undefined,
        required: question.required,
        position: question.position,
        config: question.config as QuestionConfig,
        options: optionRows
          .filter((option) => option.question_id === question.id)
          .map((option) => ({
            id: option.id,
            label: option.label,
            description: option.description ?? undefined,
          })),
      })),
    };
  }
}

const mockRepository = new MockFormRepository();
const remoteRepository = new SupabaseFormRepository();

export const formRepository: FormRepository = {
  async getPublicForm(formId) {
    if (isSupabaseConfigured) {
      try {
        const remoteForm = await remoteRepository.getPublicForm(formId);
        if (remoteForm) return remoteForm;
      } catch {
        // The demo remains usable while the remote schema is unavailable.
      }
    }
    return mockRepository.getPublicForm(formId);
  },
};
