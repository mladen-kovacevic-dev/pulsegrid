import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { WatchlistItemDto } from "../../models/watchlist/WatchlistItemDto";
import type { ApiResponse, IWatchlistAPIService } from "./IWatchlistAPIService";

const BASE = import.meta.env.VITE_API_URL + "watchlist";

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

export const watchlistApi: IWatchlistAPIService = {
  async getMine() {
    return axios
      .get<ApiResponse<WatchlistItemDto[]>>(BASE, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load watchlist"));
  },

  async add(tournamentId) {
    return axios
      .post<ApiResponse<WatchlistItemDto>>(`${BASE}/${tournamentId}`, undefined, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to add tournament"));
  },

  async remove(tournamentId) {
    return axios
      .delete<ApiResponse<void>>(`${BASE}/${tournamentId}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to remove tournament"));
  },
};
