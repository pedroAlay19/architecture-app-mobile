import { ProjectStatus } from '../interfaces/project.interface';

// Query keys de la réplica local
export const LOCAL_PROJECTS_KEY = ['local-projects'] as const;

export const localProjectsKeys = {
  list: (ownerId: string, status: ProjectStatus) =>
    [...LOCAL_PROJECTS_KEY, ownerId, 'list', status] as const,
  unsyncedCount: (ownerId: string) => [...LOCAL_PROJECTS_KEY, ownerId, 'unsynced-count'] as const,
  detail: (ownerId: string, id: string) => [...LOCAL_PROJECTS_KEY, ownerId, 'detail', id] as const,
};
