import { demoForm } from '../features/form/data/demoForm';
import type { PublicForm } from '../features/form/types/form';

export interface FormRepository {
  getPublicForm(formId: string): Promise<PublicForm | null>;
}

class MockFormRepository implements FormRepository {
  async getPublicForm(formId: string): Promise<PublicForm | null> {
    return formId === demoForm.id ? demoForm : null;
  }
}

export const formRepository: FormRepository = new MockFormRepository();
