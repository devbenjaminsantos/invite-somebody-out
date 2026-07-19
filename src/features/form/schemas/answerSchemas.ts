import { z } from 'zod';
import type { Question } from '../types/form';

export function getAnswerSchema(question: Question): z.ZodType {
  const requiredMessage = 'Escolha ou escreva uma resposta para continuar.';

  switch (question.type) {
    case 'single-choice':
    case 'binary-choice':
      return question.required
        ? z.string({ error: requiredMessage }).min(1, requiredMessage)
        : z.string().optional();
    case 'multiple-choice': {
      let schema = z.array(z.string());
      const minimum = question.config?.minSelections ?? (question.required ? 1 : 0);
      const maximum = question.config?.maxSelections;
      if (minimum > 0)
        schema = schema.min(minimum, `Escolha pelo menos ${minimum} opção.`);
      if (maximum) schema = schema.max(maximum, `Escolha no máximo ${maximum} opções.`);
      return schema;
    }
    case 'scale':
      return question.required
        ? z.number({ error: requiredMessage })
        : z.number().optional();
    case 'short-text':
    case 'long-text': {
      let schema = z
        .string()
        .max(
          question.config?.max ?? 500,
          `Use no máximo ${question.config?.max ?? 500} caracteres.`,
        );
      if (question.required) schema = schema.trim().min(1, requiredMessage);
      return schema;
    }
  }
}
