import { notifyLocal } from '@/lib/notifications';
import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import { LOCAL_PROJECTS_KEY } from '../constants/local-projects.keys';
import { SyncResult, syncProjects } from './projects.sync';

export const SYNC_PROJECTS_KEY = ['sync-projects'] as const;

export interface SyncOptions {
  /**
   * Avisar con una notificación si se subieron pendientes. Lo usan los
   * disparadores automáticos (volvió la red, la app volvió a primer plano).
   * No lo usa la sync inmediata tras crear/editar: con red sería ruido.
   */
  notify?: boolean;
}

/**
 * Expone el motor de sync a React. Corre en segundo plano: el usuario nunca
 * tiene que pedirla.
 * - `sync(options)` devuelve una promesa; quien la dispara decide qué hacer con un error.
 * - `isSyncing` es global (useIsMutating): cualquier componente lo ve.
 */
export const useProjectsSync = () => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();
  const queryClient = useQueryClient();
  const isSyncing = useIsMutating({ mutationKey: SYNC_PROJECTS_KEY }) > 0;

  const { mutateAsync } = useMutation<SyncResult, Error, SyncOptions>({
    mutationKey: SYNC_PROJECTS_KEY,
    mutationFn: () => syncProjects(db, userId),
    networkMode: 'always',
    onSuccess: ({ pushed }, { notify }) => {
      if (!notify || pushed === 0) return;
      notifyLocal(
        'Proyectos sincronizados',
        pushed === 1
          ? 'Se subió 1 proyecto que tenías pendiente.'
          : `Se subieron ${pushed} proyectos que tenías pendientes.`,
      );
    },
    // Reemplaza el toast global: una sync en segundo plano sin red no es un error para el usuario.
    onError: () => {},
    // Aunque falle a la mitad, algunos proyectos pudieron subirse: refrescar siempre.
    onSettled: () => queryClient.invalidateQueries({ queryKey: LOCAL_PROJECTS_KEY }),
  });

  return { sync: mutateAsync, isSyncing };
};
