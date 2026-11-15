import { api } from "@/lib/api/client";
import { ApiResponse } from "@/lib/api/interfaces/api-response.interface";
import { CreateProject } from "../interfaces/create-project.interface";

export const createProjectAction = async (payload: CreateProject): Promise<ApiResponse<{ id: string }>> => {
  const { data: res } = await api.post<ApiResponse<{ id: string }>>('/projects', payload);
  return res;
};
