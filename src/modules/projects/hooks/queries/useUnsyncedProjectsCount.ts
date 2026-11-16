import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useQuery } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import { localProjectsKeys } from '../../constants/local-projects.keys';
import { countUnsyncedProjects } from '../../db/local-projects.repository';

export const useUnsyncedProjectsCount = () => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();

  return useQuery({
    queryKey: localProjectsKeys.unsyncedCount(userId),
    queryFn: () => countUnsyncedProjects(db, userId),
    networkMode: 'always',
  });
};
