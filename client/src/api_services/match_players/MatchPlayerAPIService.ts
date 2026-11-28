import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";
import type { ApiResponse, IMatchPlayerAPIService } from "./IMatchPlayerAPIService";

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

export const matchPlayersApi: IMatchPlayerAPIService = {
  async getByMatchId(matchId) {
    return apiClient
      .get<ApiResponse<MatchPlayerDto[]>>(`matches/${matchId}/players`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load match players"));
  },

  async add(matchId, payload) {
    return apiClient
      .post<ApiResponse<MatchPlayerDto>>(`matches/${matchId}/players`, payload)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to add match player"));
  },
};
