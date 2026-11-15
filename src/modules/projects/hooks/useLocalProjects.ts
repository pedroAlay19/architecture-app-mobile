import { useRequiredUserId } from '@/modules/auth/hooks/useRequiredUserId';
import { useQuery } from '@tanstack/react-query';
import { useSQLiteContext } from 'expo-sqlite';
import { localProjectsKeys } from '../constants/local-projects.keys';
import {
  countUnsyncedProjects,
  getLocalProjectById,
  getLocalProjects,
} from '../db/local-projects.repository';
import { ProjectStatus } from '../interfaces/project.interface';

/*
 * Lecturas de la UI: SIEMPRE desde SQLite, haya o no internet.
 * networkMode 'always': React Query no debe pausarlas por falta de red,
 * porque no usan la red.
 */

export const useLocalProjects = (status: ProjectStatus) => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();

  return useQuery({
    queryKey: localProjectsKeys.list(userId, status),
    queryFn: () => getLocalProjects(db, userId, status),
    networkMode: 'always',
  });
};

export const useUnsyncedProjectsCount = () => {
  const db = useSQLiteContext();
  const userId = useRequiredUserId();

  return useQuery({
    queryKey: localProjectsKeys.unsyncedCount(userId),
    queryFn: () => countUnsyncedProjects(db, userId),
    networkMode: 'always',
  });
};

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
