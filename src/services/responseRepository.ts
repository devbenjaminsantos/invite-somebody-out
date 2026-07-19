import type { FormSubmission } from '../features/form/types/form';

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

export const responseRepository: ResponseRepository = new DemoResponseRepository();
