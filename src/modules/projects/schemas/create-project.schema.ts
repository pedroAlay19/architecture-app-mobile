import { z } from 'zod';

const isRealDate = (value: string): boolean => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Debe tener al menos 2 caracteres'),
  location: z.string().trim().min(2, 'Debe tener al menos 2 caracteres'),
  client: z.string().trim().min(2, 'Debe tener al menos 2 caracteres'),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa el formato AAAA-MM-DD')
    .refine(isRealDate, 'La fecha no existe'),
  durationDays: z
    .string()
    .regex(/^\d+$/, 'Solo números enteros')
    .refine((v) => Number(v) >= 1, 'Debe ser al menos 1 día'),
  totalBudget: z
    .string()
    .regex(/^\d+(\.\d{1,2})?$/, 'Monto inválido (máximo 2 decimales)'),
});

export type CreateProjectForm = z.infer<typeof createProjectSchema>;

export const emptyProjectForm: CreateProjectForm = {
  name: '',
  location: '',
  client: '',
  startDate: '',
  durationDays: '',
  totalBudget: '',
};
