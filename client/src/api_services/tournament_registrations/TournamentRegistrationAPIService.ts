import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { ApiResponse, ITournamentRegistrationAPIService, TournamentRegistrationDto } from "./ITournamentRegistrationAPIService";

const BASE = import.meta.env.VITE_API_URL + "tournaments";
const apiClient = axios.create({ baseURL: import.meta.env.VITE_API_URL });

apiClient.interceptors.request.use((config) => {
  const token = readItem("authToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const err = <T>(e: Error, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const tournamentRegistrationsApi: ITournamentRegistrationAPIService = {
  async register(tournamentId, teamId) {
    return apiClient
      .post<ApiResponse<TournamentRegistrationDto>>(`${BASE}/${tournamentId}/register`, { teamId })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to register"));
  },

  async getByTournamentId(tournamentId) {
    return apiClient
      .get<ApiResponse<TournamentRegistrationDto[]>>(`${BASE}/${tournamentId}/registrations`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load registrations"));
  },

  async updateStatus(tournamentId, teamId, status, seed) {
    return apiClient
      .patch<ApiResponse<void>>(`${BASE}/${tournamentId}/registrations/${teamId}/status`, { status, seed: seed ?? null })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update status"));
  },
};