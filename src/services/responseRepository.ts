import type { FormSubmission } from '../features/form/types/form';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export interface ResponseRepository {
  submit(submission: FormSubmission): Promise<{ id: string }>;
}

class DemoResponseRepository implements ResponseRepository {
  async submit(submission: FormSubmission): Promise<{ id: string }> {
    void submission;
    await Promise.resolve();
    return { id: globalThis.crypto?.randomUUID?.() ?? `demo-${Date.now()}` };
  }
}

class SupabaseResponseRepository implements ResponseRepository {
  async submit(submission: FormSubmission): Promise<{ id: string }> {
    if (!supabase) throw new Error('Supabase não está configurado.');

    const { data, error } = await supabase.rpc('submit_form_response', {
      p_form_id: submission.formId,
      p_respondent_name: submission.respondentName ?? '',
      p_answers: submission.answers,
      p_started_at: submission.startedAt,
      p_completed_at: submission.completedAt,
      p_client_submission_id: submission.clientSubmissionId,
    });

    if (error) throw error;
    if (typeof data !== 'string') throw new Error('Resposta inesperada do Supabase.');
    return { id: data };
  }
}

export const responseRepository: ResponseRepository = isSupabaseConfigured
  ? new SupabaseResponseRepository()
  : new DemoResponseRepository();
