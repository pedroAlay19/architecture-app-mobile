import { ApiError, toApiError } from '@/lib/api/error';
import type { SQLiteDatabase } from 'expo-sqlite';
import { createProjectAction } from '../actions/create-project.action';
import { getProjectsAction } from '../actions/get-projects.action';
import {
  getPendingProjects,
  markProjectSynced,
  markProjectSyncError,
  replaceSyncedProjects,
} from '../db/local-projects.repository';
import { localProjectToCreatePayload } from '../utils/local-project.mapper';

/**
 * Motor de sincronización de proyectos. No sabe nada de React: recibe la base
 * y el usuario, y deja SQLite igual al servidor.
 *
 *   1. push: sube la cola de 'pending' (con su uuid → idempotente).
 *   2. pull: baja la lista del servidor y actualiza la réplica local.
 *
 * Si se pide una sincronización mientras otra corre, no se lanza en paralelo:
 * se marca `rerunRequested` y al terminar se hace una vuelta más, para no
 * perder lo que se escribió durante la primera.
 */

export interface SyncResult {
  /** Cuántos proyectos pendientes se subieron al servidor en esta sincronización. */
  pushed: number;
}

let currentSync: Promise<SyncResult> | null = null;
let rerunRequested = false;

export function syncProjects(db: SQLiteDatabase, ownerId: string): Promise<SyncResult> {
  if (currentSync) {
    rerunRequested = true;
    return currentSync;
  }

  currentSync = (async () => {
    try {
      let pushed = 0;
      do {
        rerunRequested = false;
        pushed += await pushPendingProjects(db, ownerId);
        await pullProjects(db, ownerId);
      } while (rerunRequested);
      return { pushed };
    } finally {
      currentSync = null;
    }
  })();

  return currentSync;
}

/** Devuelve cuántos se subieron con éxito. */
async function pushPendingProjects(db: SQLiteDatabase, ownerId: string): Promise<number> {
  const pending = await getPendingProjects(db, ownerId);
  let pushed = 0;

  for (const project of pending) {
    try {
      await createProjectAction(localProjectToCreatePayload(project));
      await markProjectSynced(db, project.id, project.updatedAt);
      pushed++;
    } catch (error) {
      const apiError = toApiError(error);

      // Fallas temporales: se corta la vuelta y todo queda 'pending' para reintentar.
      if (isRetryable(apiError)) throw apiError;

      // El servidor lo rechazó (400, 409...): reintentar no sirve, el usuario debe corregirlo.
      await markProjectSyncError(db, project.id, apiError.message);
    }
  }

  return pushed;
}

async function pullProjects(db: SQLiteDatabase, ownerId: string): Promise<void> {
  const remoteProjects = await getProjectsAction();
  await replaceSyncedProjects(db, ownerId, remoteProjects);
}

/** Sin red, sesión vencida o error del servidor → vale la pena reintentar más tarde. */
const isRetryable = (error: ApiError): boolean =>
  error.isNetworkError || error.status === undefined || error.status === 401 || error.status >= 500;
