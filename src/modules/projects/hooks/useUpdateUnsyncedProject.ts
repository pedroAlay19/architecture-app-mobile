import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import Toast from 'react-native-toast-message';
import { LOCAL_PROJECTS_KEY } from '../constants/local-projects.keys';
import { updateUnsyncedProject } from '../db/local-projects.repository';
import { CreateProjectForm } from '../schemas/create-project.schema';
import { useProjectsSync } from '../sync/useProjectsSync';

interface UpdateUnsyncedProjectVariables {
  id: string;
  form: CreateProjectForm;
}

/** Editar un proyecto que aún no está en el servidor. Vuelve a 'pending' y se reintenta. */
export const useUpdateUnsyncedProject = () => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();
  const queryClient = useQueryClient();
  const { sync } = useProjectsSync();

  return useMutation<void, Error, UpdateUnsyncedProjectVariables>({
    mutationFn: ({ id, form }) => updateUnsyncedProject(db, userId, id, form),
    networkMode: 'always',
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: LOCAL_PROJECTS_KEY });
      Toast.show({ type: 'success', text1: 'Cambios guardados' });
      sync({}).catch(() => {});
    },
  });
};
