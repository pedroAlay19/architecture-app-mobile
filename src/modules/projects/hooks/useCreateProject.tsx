import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import Toast from 'react-native-toast-message';
import { LOCAL_PROJECTS_KEY } from '../constants/local-projects.keys';
import { createLocalProject } from '../db/local-projects.repository';
import { CreateProjectForm } from '../schemas/create-project.schema';
import { useProjectsSync } from '../sync/useProjectsSync';

/**
 * Offline-first: crear = escribir en SQLite (instantáneo, sin red).
 * Subirlo al servidor es trabajo del motor de sync, que se dispara enseguida.
 */
export const useCreateProject = () => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();
  const queryClient = useQueryClient();
  const { sync } = useProjectsSync();

  return useMutation<string, Error, CreateProjectForm>({
    mutationFn: (form) => createLocalProject(db, userId, form),
    networkMode: 'always',
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: LOCAL_PROJECTS_KEY });
      Toast.show({ type: 'success', text1: 'Proyecto guardado' });
      sync({}).catch(() => {});
    },
  });
};
