import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { MatchDto } from "../../models/matches/MatchDto";
import type { TournamentDto } from "../../models/tournaments/TournamentDto.ts";
import type { ApiResponse, ITournamentAPIService } from "./ITournamentAPIService";

const BASE = import.meta.env.VITE_API_URL + "tournaments";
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

export const tournamentsApi: ITournamentAPIService = {
  async getAll(page = 1, limit = 20) {
    return apiClient
      .get<ApiResponse<{ items: TournamentDto[]; total: number; page: number; limit: number }>>(
        `${BASE}?page=${page}&limit=${limit}`
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load tournaments"));
  },

  async getById(id) {
    return apiClient
      .get<ApiResponse<TournamentDto>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load tournament"));
  },

  async create(payload) {
    return apiClient
      .post<ApiResponse<TournamentDto>>(BASE, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create tournament"));
  },

  async generateBracket(id) {
    return apiClient
      .post<ApiResponse<MatchDto[]>>(`${BASE}/${id}/generate-bracket`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to generate bracket"));
  },
  async update(id, payload) {
    return apiClient
      .put<ApiResponse<TournamentDto>>(`${BASE}/${id}`, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update tournament"));
  },

  async delete(id) {
    return apiClient
      .delete<ApiResponse<void>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to delete tournament"));
  },
  async updateStatus(id, status) {
    return apiClient
      .patch<ApiResponse<void>>(`${BASE}/${id}/status`, { status })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update status"));
  },
};
