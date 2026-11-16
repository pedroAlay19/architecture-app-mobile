import { ApiError } from "@/lib/api/error";
import { ApiResponse } from "@/lib/api/interfaces/api-response.interface";
import { PROJECTS_KEY } from "@/modules/projects/constants/projects.keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { deleteBudgetAction } from "../../actions/delete-budget.action";

export const useDeleteBudget = (projectId: string) => {
    const queryClient = useQueryClient();

    return useMutation<ApiResponse<null>, ApiError, void>({
        mutationFn: () => deleteBudgetAction(projectId),
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: PROJECTS_KEY });
            Toast.show({ type: 'success', text1: res.message });
        },
    });
};
