import { WatchlistItemDto } from "../../DTOs/watchlist/WatchlistItemDto";

export interface IWatchlistService {
  add(userId: number, tournamentId: number): Promise<WatchlistItemDto | null>;
  remove(userId: number, tournamentId: number): Promise<boolean>;
  getByUserId(userId: number): Promise<WatchlistItemDto[]>;
}
