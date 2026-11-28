import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { MatchDto } from "../../models/matches/MatchDto";
import type { ApiResponse, IMatchAPIService } from "./IMatchAPIService";

const BASE = import.meta.env.VITE_API_URL;

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: Error, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const matchesApi: IMatchAPIService = {
  async getByTournamentId(tournamentId) {
    return axios
      .get<ApiResponse<MatchDto[]>>(`${BASE}tournaments/${tournamentId}/matches`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load matches"));
  },

  async create(payload) {
    return axios
      .post<ApiResponse<MatchDto>>(`${BASE}matches`, payload, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to create match"));
  },
  async updateResult(id, payload) {
    return axios
      .patch<ApiResponse<void>>(`${BASE}matches/${id}/result`, payload, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to update result"));
  },
  async getById(id: number) {
    return axios
      .get<ApiResponse<MatchDto>>(`${BASE}matches/${id}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load match"));
  },
  async getMe() {
    return axios
      .get<ApiResponse<MatchDto[]>>(`${BASE}matches/me`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load my matches"));
  },
};
