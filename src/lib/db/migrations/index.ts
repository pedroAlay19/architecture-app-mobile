import type { SQLiteDatabase } from 'expo-sqlite';
import { createLocalProjects } from './001-create-local-projects';
import { projectsLocalReplica } from './002-projects-local-replica';

type Migration = (db: SQLiteDatabase) => Promise<void>;

/**
 * Historial del esquema. La posición en el arreglo ES la versión.
 * Nunca editar ni reordenar una migración publicada: agregar una nueva al final.
 */
const migrations: Migration[] = [
  createLocalProjects, // v1
  projectsLocalReplica, // v2
];

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  // WAL: mejor rendimiento y lecturas concurrentes con escrituras.
  // No se puede cambiar dentro de una transacción, por eso va antes.
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = row?.user_version ?? 0;
  const targetVersion = migrations.length;

  while (currentVersion < targetVersion) {
    const migrate = migrations[currentVersion];
    const nextVersion = currentVersion + 1;

    await db.withTransactionAsync(async () => {
      await migrate(db);
      await db.execAsync(`PRAGMA user_version = ${nextVersion}`);
    });

    if (__DEV__) console.log(`[db] migrated to v${nextVersion}`);
    currentVersion = nextVersion;
  }
}