import { notifyLocal } from '@/lib/notifications';
import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import { LOCAL_PROJECTS_KEY } from '../constants/local-projects.keys';
import { SyncResult, syncProjects } from './projects.sync';

export const SYNC_PROJECTS_KEY = ['sync-projects'] as const;

export interface SyncOptions {
  notify?: boolean;
}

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
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: LOCAL_PROJECTS_KEY }),
  });

  return { sync: mutateAsync, isSyncing };
};
