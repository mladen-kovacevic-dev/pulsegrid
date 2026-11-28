import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { UserDto } from "../../models/user/UserTypes";
import type { ApiResponse, IUsersAPIService } from "./IUsersAPIService";

const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL });

apiClient.interceptors.request.use((config) => {
  const token = readItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const err = <T>(e: Error, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const usersApi: IUsersAPIService = {
  async getAll() {
    return apiClient
      .get<ApiResponse<UserDto[]>>("users")
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load users"));
  },

  async getById(id) {
    return apiClient
      .get<ApiResponse<UserDto>>(`users/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load user"));
  },
  async getProfile(id) {
    return apiClient
      .get<ApiResponse<UserDto>>(`users/${id}/profile`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load user profile"));
  },

  async deactivate(id) {
    return apiClient
      .patch<ApiResponse<void>>(`users/${id}/deactivate`, {})
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to deactivate user"));
  },

  async searchByUsername(query) {
    return apiClient
      .get<ApiResponse<UserDto[]>>(
        `users/search/by-username?query=${encodeURIComponent(query)}`
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to search users"));
  },
  async changeRole(id, role) {
    return apiClient
      .patch<ApiResponse<void>>(`users/${id}/role`, { role })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to change role"));
  },
  async updateMe(payload) {
    return apiClient
      .patch<ApiResponse<void>>("users/me", payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update profile"));
  },
};