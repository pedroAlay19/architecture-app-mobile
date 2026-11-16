import type { ProjectBudget } from '@/modules/budget/interfaces/budget.interface';
import { Project } from './project.interface';

export interface ProjectDetail extends Project {
  budget: ProjectBudget;
}
