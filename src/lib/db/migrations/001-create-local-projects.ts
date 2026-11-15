import type { SQLiteDatabase } from 'expo-sqlite';

export async function createLocalProjects(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    CREATE TABLE local_projects (
      id                 TEXT PRIMARY KEY NOT NULL,
      name               TEXT NOT NULL,
      location           TEXT NOT NULL,
      client             TEXT NOT NULL,
      start_date         TEXT NOT NULL,
      duration_days      INTEGER NOT NULL,
      total_budget_cents INTEGER NOT NULL,
      sync_status        TEXT NOT NULL DEFAULT 'pending'
                         CHECK (sync_status IN ('pending', 'synced', 'error')),
      sync_error         TEXT,
      created_at         TEXT NOT NULL,
      updated_at         TEXT NOT NULL
    );

    CREATE INDEX idx_local_projects_sync_status
      ON local_projects (sync_status);
  `);
}