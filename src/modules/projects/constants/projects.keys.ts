// Query keys de los proyectos que se leen del API
export const PROJECTS_KEY = ['projects'] as const;

export const projectsKeys = {
  detail: (id: string) => [...PROJECTS_KEY, 'detail', id] as const,
};
