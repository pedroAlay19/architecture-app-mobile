import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import Toast from 'react-native-toast-message';
import { LOCAL_PROJECTS_KEY } from '../../constants/local-projects.keys';
import { deleteUnsyncedProject } from '../../db/local-projects.repository';

export const useDeleteUnsyncedProject = () => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: (id) => deleteUnsyncedProject(db, userId, id),
    networkMode: 'always',
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: LOCAL_PROJECTS_KEY });
      Toast.show({ type: 'success', text1: 'Proyecto eliminado del dispositivo' });
    },
  });
};
