export interface CreateProject {
  /** Generado en el cliente (uuid v4). Hace idempotente el POST. */
  id?: string;
  name: string;
  location: string;
  client: string;
  startDate: string; // YYYY-MM-DD
  durationDays: number;
  totalBudget: number;
}
