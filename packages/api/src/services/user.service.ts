
import { apiClient } from "../client/api-client";
import { USER_ENDPOINTS } from "../endpoints/user.endpoints";

import type {
    ApiEnvelope,
    UserProfile,
    UpdateUserProfileRequest,
} from "../types/user.types";

export const userService = {
    getCurrentUser() {
        return apiClient.get<ApiEnvelope<UserProfile>>(
            USER_ENDPOINTS.GET_CURRENT_USER,
        );
    },

    updateCurrentUser(payload: UpdateUserProfileRequest) {
        return apiClient.patch<ApiEnvelope<UserProfile>>(
            USER_ENDPOINTS.UPDATE_CURRENT_USER,
            payload,
        );
    },
};
