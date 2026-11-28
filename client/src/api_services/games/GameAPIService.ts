import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { GameDto } from "../../models/games/GameDto";
import type { ApiResponse, IGameAPIService } from "./IGameAPIService";

const BASE = import.meta.env.VITE_API_URL + "games";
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

export const gamesApi: IGameAPIService = {
  async getAll(page = 1, limit = 20) {
    return apiClient
      .get<ApiResponse<{ items: GameDto[]; total: number; page: number; limit: number }>>(
        `${BASE}?page=${page}&limit=${limit}`
      )
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load games"));
  },

  async getById(id) {
    return apiClient
      .get<ApiResponse<GameDto>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load game"));
  },

  async create(payload) {
    return apiClient
      .post<ApiResponse<GameDto>>(BASE, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create game"));
  },
  async update(id, payload) {
    return apiClient
      .put<ApiResponse<GameDto>>(`${BASE}/${id}`, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update game"));
  },

  async delete(id) {
    return apiClient
      .delete<ApiResponse<void>>(`${BASE}/${id}`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to delete game"));
  },
};