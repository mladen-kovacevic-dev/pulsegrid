import type { WatchlistItemDto } from "../../models/watchlist/WatchlistItemDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IWatchlistAPIService {
  getMine(): Promise<ApiResponse<WatchlistItemDto[]>>;
  add(tournamentId: number): Promise<ApiResponse<WatchlistItemDto>>;
  remove(tournamentId: number): Promise<ApiResponse<void>>;
}
