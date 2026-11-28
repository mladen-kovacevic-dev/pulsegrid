import { ResultSetHeader, RowDataPacket } from "mysql2";
import { WatchlistItemDto } from "../../../Domain/DTOs/watchlist/WatchlistItemDto";
import { UserWatchlistItem } from "../../../Domain/models/UserWatchlistItem";
import { IWatchlistRepository } from "../../../Domain/repositories/watchlist/IWatchlistRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export class WatchlistRepository implements IWatchlistRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): WatchlistItemDto {
    return new WatchlistItemDto(
      r.userId,
      r.tournamentId,
      r.addedAt ? new Date(r.addedAt) : new Date(),
      r.tournamentName ?? "",
      r.format ?? "",
      r.status ?? "",
      r.startDate ? new Date(r.startDate) : new Date(),
    );
  }

  async add(item: UserWatchlistItem): Promise<WatchlistItemDto | null> {
    const res = await this.db.getWriteConnection();
    if (!res) return null;

    try {
      await res.conn.execute<ResultSetHeader>(
        `INSERT IGNORE INTO user_watchlist (user_id, tournament_id)
         VALUES (?, ?)`,
        [item.userId, item.tournamentId],
      );

      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           wl.user_id AS userId,
           wl.tournament_id AS tournamentId,
           wl.added_at AS addedAt,
           t.name AS tournamentName,
           t.format,
           t.status,
           t.start_date AS startDate
         FROM user_watchlist wl
         INNER JOIN tournaments t ON t.id = wl.tournament_id
         WHERE wl.user_id = ? AND wl.tournament_id = ?
         LIMIT 1`,
        [item.userId, item.tournamentId],
      );

      return rows.length > 0 ? this.map(rows[0]) : null;
    } catch (err: unknown) {
      this.logger.error("WatchlistRepository", "add failed", err);
      return null;
    } finally {
      res.conn.release();
    }
  }

  async remove(userId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM user_watchlist WHERE user_id = ? AND tournament_id = ?`,
        [userId, tournamentId],
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("WatchlistRepository", "remove failed", err);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async exists(userId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getReadConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM user_watchlist WHERE user_id = ? AND tournament_id = ?`,
        [userId, tournamentId],
      );
      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err: unknown) {
      this.logger.error("WatchlistRepository", "exists failed", err);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async findByUserId(userId: number): Promise<WatchlistItemDto[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           wl.user_id AS userId,
           wl.tournament_id AS tournamentId,
           wl.added_at AS addedAt,
           t.name AS tournamentName,
           t.format,
           t.status,
           t.start_date AS startDate
         FROM user_watchlist wl
         INNER JOIN tournaments t ON t.id = wl.tournament_id
         WHERE wl.user_id = ?
         ORDER BY wl.added_at DESC`,
        [userId],
      );
      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("WatchlistRepository", "findByUserId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }
}