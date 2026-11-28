import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { TeamDto } from "../../models/teams/TeamDto";
import type { ApiResponse, ITeamAPIService } from "./ITeamAPIService";

const BASE = import.meta.env.VITE_API_URL + "teams";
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

export const teamsApi: ITeamAPIService = {
  async getAll(page = 1, limit = 20) {
    return apiClient
      .get<ApiResponse<{ items: TeamDto[]; total: number; page: number; limit: number }>>(
        `${BASE}?page=${page}&limit=${limit}`
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load teams"));
  },

  async getById(id) {
    return apiClient
      .get<ApiResponse<TeamDto>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load team"));
  },

  async create(payload) {
    return apiClient
      .post<ApiResponse<TeamDto>>(BASE, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create team"));
  },
  async delete(id) {
    return apiClient
      .delete<ApiResponse<void>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to delete team"));
  },

  async leave(id) {
    return apiClient
      .post<ApiResponse<void>>(`${BASE}/${id}/leave`, {})
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to leave team"));
  },

  async transferCaptaincy(id, toUserId) {
    return apiClient
      .patch<ApiResponse<void>>(`${BASE}/${id}/transfer-captaincy`, { toUserId })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to transfer captaincy"));
  },
};