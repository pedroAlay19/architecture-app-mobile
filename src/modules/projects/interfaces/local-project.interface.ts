import { ProjectStatus } from './project.interface';

/**
 * - synced:  igual que en el servidor.
 * - pending: creado/editado en el teléfono, falta subirlo (el `sincronizado = 0` de la guía).
 * - error:   el servidor lo rechazó (ej. 400); el usuario debe corregirlo.
 */
export type SyncStatus = 'pending' | 'synced' | 'error';

/** La fila tal como la devuelve SQLite (snake_case, dinero en centavos). */
export interface LocalProjectRow {
  id: string;
  owner_id: string;
  name: string;
  location: string;
  client: string;
  start_date: string;
  duration_days: number;
  estimated_end_date: string | null;
  total_budget_cents: number;
  status: ProjectStatus;
  sync_status: SyncStatus;
  sync_error: string | null;
  created_at: string;
  updated_at: string;
}

/** Lo que usa la app (camelCase, dinero en unidades). */
export interface LocalProject {
  id: string;
  name: string;
  location: string;
  client: string;
  startDate: string;
  durationDays: number;
  /** Lo calcula el servidor: es null hasta la primera sincronización. */
  estimatedEndDate: string | null;
  totalBudget: number;
  status: ProjectStatus;
  syncStatus: SyncStatus;
  syncError: string | null;
  createdAt: string;
  updatedAt: string;
}
