import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useQuery } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import { localProjectsKeys } from '../../constants/local-projects.keys';
import { getLocalProjects } from '../../db/local-projects.repository';
import { ProjectStatus } from '../../interfaces/project.interface';

export const useLocalProjects = (status: ProjectStatus) => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();

  return useQuery({
    queryKey: localProjectsKeys.list(userId, status),
    queryFn: () => getLocalProjects(db, userId, status),
    networkMode: 'always',
  });
};
