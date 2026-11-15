import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * v2 — offline-first: la tabla deja de ser "solo borradores" y pasa a ser la
 * réplica local de TODOS los proyectos del usuario (los del servidor llegan
 * como 'synced', los creados en el teléfono nacen como 'pending').
 */
export async function projectsLocalReplica(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    ALTER TABLE local_projects RENAME TO projects;
    DROP INDEX IF EXISTS idx_local_projects_sync_status;

    ALTER TABLE projects ADD COLUMN owner_id TEXT NOT NULL DEFAULT '';
    ALTER TABLE projects ADD COLUMN status TEXT NOT NULL DEFAULT 'in_progress'
      CHECK (status IN ('in_progress', 'completed'));
    ALTER TABLE projects ADD COLUMN estimated_end_date TEXT;

    -- Filas de prueba de la v1 no tienen dueño y no se pueden atribuir a nadie.
    DELETE FROM projects WHERE owner_id = '';

    CREATE INDEX idx_projects_owner_status ON projects (owner_id, status);
    CREATE INDEX idx_projects_owner_sync_status ON projects (owner_id, sync_status);
  `);
}
