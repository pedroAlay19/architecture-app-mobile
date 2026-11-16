import { ApiError } from "@/lib/api/error"
import { useQuery } from "@tanstack/react-query"
import { getProjectAction } from "../../actions/get-project.action"
import { projectsKeys } from "../../constants/projects.keys"
import { ProjectDetail } from "../../interfaces/project-detail.interface"

export const useProjectDetail = (id: string) => 
    useQuery<ProjectDetail, ApiError>({
        queryKey: projectsKeys.detail(id),
        queryFn: () => getProjectAction(id),
        enabled: !!id
    })