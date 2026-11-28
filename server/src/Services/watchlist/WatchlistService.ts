import { WatchlistItemDto } from "../../Domain/DTOs/watchlist/WatchlistItemDto";
import { UserWatchlistItem } from "../../Domain/models/UserWatchlistItem";
import { IWatchlistRepository } from "../../Domain/repositories/watchlist/IWatchlistRepository";
import { IWatchlistService } from "../../Domain/services/watchlist/IWatchlistService";

export class WatchlistService implements IWatchlistService {
  public constructor(private readonly watchlistRepo: IWatchlistRepository) {}

  async add(userId: number, tournamentId: number): Promise<WatchlistItemDto | null> {
    if (await this.watchlistRepo.exists(userId, tournamentId)) {
      const existing = await this.watchlistRepo.findByUserId(userId);
      return existing.find((item) => item.tournamentId === tournamentId) ?? null;
    }

    return this.watchlistRepo.add(new UserWatchlistItem(userId, tournamentId));
  }

  async remove(userId: number, tournamentId: number): Promise<boolean> {
    return this.watchlistRepo.remove(userId, tournamentId);
  }

  async getByUserId(userId: number): Promise<WatchlistItemDto[]> {
    return this.watchlistRepo.findByUserId(userId);
  }
}
