import { CreateProject } from '../interfaces/create-project.interface';
import { LocalProject, LocalProjectRow } from '../interfaces/local-project.interface';
import { CreateProjectForm } from '../schemas/create-project.schema';

/** Dinero como entero en centavos: evita errores de punto flotante (0.1 + 0.2). */
export const toCents = (amount: number): number => Math.round(amount * 100);

export const rowToLocalProject = (row: LocalProjectRow): LocalProject => ({
  id: row.id,
  name: row.name,
  location: row.location,
  client: row.client,
  startDate: row.start_date,
  durationDays: row.duration_days,
  estimatedEndDate: row.estimated_end_date,
  totalBudget: row.total_budget_cents / 100,
  status: row.status,
  syncStatus: row.sync_status,
  syncError: row.sync_error,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const localProjectToForm = (project: LocalProject): CreateProjectForm => ({
  name: project.name,
  location: project.location,
  client: project.client,
  startDate: project.startDate,
  durationDays: String(project.durationDays),
  totalBudget: String(project.totalBudget),
});

/** Lo que el motor de sync envía al API. El id viaja siempre: eso da la idempotencia. */
export const localProjectToCreatePayload = (project: LocalProject): CreateProject => ({
  id: project.id,
  name: project.name,
  location: project.location,
  client: project.client,
  startDate: project.startDate,
  durationDays: project.durationDays,
  totalBudget: project.totalBudget,
});
