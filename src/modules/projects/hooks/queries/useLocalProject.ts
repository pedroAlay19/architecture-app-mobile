import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useQuery } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import { localProjectsKeys } from '../../constants/local-projects.keys';
import { getLocalProjectById } from '../../db/local-projects.repository';

export const useLocalProject = (id: string) => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();

  return useQuery({
    queryKey: localProjectsKeys.detail(userId, id),
    queryFn: () => getLocalProjectById(db, userId, id),
    networkMode: 'always',
    enabled: !!id,
  });
};
