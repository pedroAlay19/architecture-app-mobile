import { CreateProject } from '../interfaces/create-project.interface';
import { LocalProject, LocalProjectRow } from '../interfaces/local-project.interface';
import { Project } from '../interfaces/project.interface';
import { CreateProjectForm } from '../schemas/create-project.schema';

export const toCents = (amount: number): number => Math.round(amount * 100);

/** Columnas que el usuario puede escribir desde el formulario. */
export type EditableRowValues = Pick<
  LocalProjectRow,
  'name' | 'location' | 'client' | 'start_date' | 'duration_days' | 'total_budget_cents'
>;

/** Columnas que llegan del servidor en el pull. */
export type RemoteRowValues = EditableRowValues &
  Pick<LocalProjectRow, 'id' | 'estimated_end_date' | 'status' | 'created_at'>;

// Hacia SQLite
export const formToRowValues = (form: CreateProjectForm): EditableRowValues => ({
  name: form.name,
  location: form.location,
  client: form.client,
  start_date: form.startDate,
  duration_days: Number(form.durationDays),
  total_budget_cents: toCents(Number(form.totalBudget)),
});

export const projectToRowValues = (project: Project): RemoteRowValues => ({
  id: project.id,
  name: project.name,
  location: project.location,
  client: project.client,
  start_date: project.startDate,
  duration_days: project.durationDays,
  estimated_end_date: project.estimatedEndDate,
  total_budget_cents: toCents(project.totalBudget),
  status: project.status,
  created_at: project.createdAt,
});

// Desde SQLite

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

// Desde LocalProject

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
