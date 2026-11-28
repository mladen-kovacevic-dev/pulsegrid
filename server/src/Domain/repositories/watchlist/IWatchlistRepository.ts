import { WatchlistItemDto } from "../../DTOs/watchlist/WatchlistItemDto";
import { UserWatchlistItem } from "../../models/UserWatchlistItem";

export interface IWatchlistRepository {
  add(item: UserWatchlistItem): Promise<WatchlistItemDto | null>;
  remove(userId: number, tournamentId: number): Promise<boolean>;
  exists(userId: number, tournamentId: number): Promise<boolean>;
  findByUserId(userId: number): Promise<WatchlistItemDto[]>;
}
