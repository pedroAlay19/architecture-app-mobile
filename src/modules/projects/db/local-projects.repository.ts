import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import { LocalProject, LocalProjectRow } from '../interfaces/local-project.interface';
import { Project, ProjectStatus } from '../interfaces/project.interface';
import { CreateProjectForm } from '../schemas/create-project.schema';
import { formToRowValues, projectToRowValues, rowToLocalProject } from '../utils/local-project.mapper';

// Lecturas
export async function getLocalProjects(
  db: SQLiteDatabase,
  ownerId: string,
  status: ProjectStatus,
): Promise<LocalProject[]> {
  const rows = await db.getAllAsync<LocalProjectRow>(
    `SELECT * FROM projects
      WHERE owner_id = ? AND status = ?
      ORDER BY created_at DESC`,
    ownerId,
    status,
  );
  return rows.map(rowToLocalProject);
}

export async function getLocalProjectById(
  db: SQLiteDatabase,
  ownerId: string,
  id: string,
): Promise<LocalProject | null> {
  const row = await db.getFirstAsync<LocalProjectRow>(
    'SELECT * FROM projects WHERE owner_id = ? AND id = ?',
    ownerId,
    id,
  );
  return row ? rowToLocalProject(row) : null;
}

// Todo lo que aún no está igual que en el servidor
export async function countUnsyncedProjects(db: SQLiteDatabase, ownerId: string): Promise<number> {
  const row = await db.getFirstAsync<{ count: number }>(
    `SELECT COUNT(*) AS count FROM projects
      WHERE owner_id = ? AND sync_status <> 'synced'`,
    ownerId,
  );
  return row?.count ?? 0;
}

/** La "cola de salida" del motor de sync, en orden de creación. */
export async function getPendingProjects(db: SQLiteDatabase, ownerId: string): Promise<LocalProject[]> {
  const rows = await db.getAllAsync<LocalProjectRow>(
    `SELECT * FROM projects
      WHERE owner_id = ? AND sync_status = 'pending'
      ORDER BY created_at ASC`,
    ownerId,
  );
  return rows.map(rowToLocalProject);
}

// Escrituras
export async function createLocalProject(
  db: SQLiteDatabase,
  ownerId: string,
  form: CreateProjectForm,
): Promise<string> {
  const id = Crypto.randomUUID();
  const now = new Date().toISOString();
  const values = formToRowValues(form);

  await db.runAsync(
    `INSERT INTO projects
       (id, owner_id, name, location, client, start_date, duration_days,
        total_budget_cents, status, sync_status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'in_progress', 'pending', ?, ?)`,
    id,
    ownerId,
    values.name,
    values.location,
    values.client,
    values.start_date,
    values.duration_days,
    values.total_budget_cents,
    now,
    now,
  );

  return id;
}


export async function updateUnsyncedProject(
  db: SQLiteDatabase,
  ownerId: string,
  id: string,
  form: CreateProjectForm,
): Promise<void> {
  const values = formToRowValues(form);

  const result = await db.runAsync(
    `UPDATE projects
        SET name = ?, location = ?, client = ?, start_date = ?, duration_days = ?,
            total_budget_cents = ?, sync_status = 'pending', sync_error = NULL,
            updated_at = ?
      WHERE owner_id = ? AND id = ? AND sync_status <> 'synced'`,
    values.name,
    values.location,
    values.client,
    values.start_date,
    values.duration_days,
    values.total_budget_cents,
    new Date().toISOString(),
    ownerId,
    id,
  );

  if (result.changes === 0) {
    throw new Error('Este proyecto ya se sincronizó y no se puede editar sin conexión.');
  }
}

export async function deleteUnsyncedProject(
  db: SQLiteDatabase,
  ownerId: string,
  id: string,
): Promise<void> {
  const result = await db.runAsync(
    `DELETE FROM projects
      WHERE owner_id = ? AND id = ? AND sync_status <> 'synced'`,
    ownerId,
    id,
  );

  if (result.changes === 0) {
    throw new Error('Este proyecto ya se sincronizó y no se puede eliminar.');
  }
}

export async function markProjectSynced(
  db: SQLiteDatabase,
  id: string,
  sentUpdatedAt: string,
): Promise<void> {
  await db.runAsync(
    `UPDATE projects
        SET sync_status = 'synced', sync_error = NULL
      WHERE id = ? AND updated_at = ?`,
    id,
    sentUpdatedAt,
  );
}

export async function markProjectSyncError(
  db: SQLiteDatabase,
  id: string,
  message: string,
): Promise<void> {
  await db.runAsync(
    `UPDATE projects SET sync_status = 'error', sync_error = ? WHERE id = ?`,
    message,
    id,
  );
}


export async function replaceSyncedProjects(
  db: SQLiteDatabase,
  ownerId: string,
  remoteProjects: Project[],
): Promise<void> {
  const now = new Date().toISOString();
  const remoteIds = new Set(remoteProjects.map((p) => p.id));

  await db.withTransactionAsync(async () => {
    for (const project of remoteProjects) {
      const values = projectToRowValues(project);
      await db.runAsync(
        `INSERT INTO projects
           (id, owner_id, name, location, client, start_date, duration_days,
            estimated_end_date, total_budget_cents, status, sync_status,
            sync_error, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', NULL, ?, ?)
         ON CONFLICT (id) DO UPDATE SET
           name = excluded.name,
           location = excluded.location,
           client = excluded.client,
           start_date = excluded.start_date,
           duration_days = excluded.duration_days,
           estimated_end_date = excluded.estimated_end_date,
           total_budget_cents = excluded.total_budget_cents,
           status = excluded.status,
           created_at = excluded.created_at,
           updated_at = excluded.updated_at
         WHERE projects.sync_status = 'synced'`,
        values.id,
        ownerId,
        values.name,
        values.location,
        values.client,
        values.start_date,
        values.duration_days,
        values.estimated_end_date,
        values.total_budget_cents,
        values.status,
        values.created_at,
        now,
      );
    }

    const localSynced = await db.getAllAsync<{ id: string }>(
      `SELECT id FROM projects WHERE owner_id = ? AND sync_status = 'synced'`,
      ownerId,
    );
    for (const { id } of localSynced) {
      if (!remoteIds.has(id)) {
        await db.runAsync('DELETE FROM projects WHERE id = ?', id);
      }
    }
  });
}
