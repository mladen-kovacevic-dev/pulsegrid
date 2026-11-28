import { RowDataPacket, ResultSetHeader } from "mysql2";
import { IGameRepository } from "../../../Domain/repositories/games/IGameRepository";
import { Game } from "../../../Domain/models/Game";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

const safeInt = (n: number): number => Math.max(0, Math.floor(n));

export class GameRepository implements IGameRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): Game {
    return new Game(
      r.id,
      r.name,
      r.logo ?? null,
      r.genre ?? null,
      r.max_players_per_team,
      r.created_at ? new Date(r.created_at) : new Date(),
      r.updated_at ? new Date(r.updated_at) : new Date()
    );
  }

  async create(game: Game): Promise<Game> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Game();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO games (name, logo, genre, max_players_per_team)
         VALUES (?, ?, ?, ?)`,
        [
          game.name,
          game.logo ?? null,
          game.genre ?? null,
          game.maxPlayersPerTeam,
        ]
      );

      if (result.insertId === 0) return new Game();

      return new Game(
        result.insertId,
        game.name,
        game.logo,
        game.genre,
        game.maxPlayersPerTeam
      );
    } catch (err: unknown) {
      this.logger.error("GameRepository", "create failed", err);
      return new Game();
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<Game> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Game();
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM games WHERE id = ?`, [id]
      );
      return rows.length > 0 ? this.map(rows[0]) : new Game();
    } catch (err: unknown) {
      this.logger.error("GameRepository", "findById failed", err);
      return new Game();
    } finally { res.conn.release(); }
  }

  async findAll(page: number, limit: number): Promise<{ games: Game[]; total: number }> {
    const res = await this.db.getWriteConnection();
    if (!res) return { games: [], total: 0 };

    const offset = safeInt((page - 1) * limit);
    const lim = safeInt(limit);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM games ORDER BY id DESC LIMIT ${lim} OFFSET ${offset}`
      );
      const [cnt] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as total FROM games`
      );
      return { games: rows.map((r) => this.map(r)), total: cnt[0]?.total ?? 0 };
    } catch (err: unknown) {
      this.logger.error("GameRepository", "findAll failed", err);
      return { games: [], total: 0 };
    } finally { res.conn.release(); }
  }
  async update(game: Game): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE games SET name = ?, logo = ?, genre = ?, max_players_per_team = ? WHERE id = ?`,
        [game.name, game.logo ?? null, game.genre ?? null, game.maxPlayersPerTeam, game.id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("GameRepository", "update failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM games WHERE id = ?`, [id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("GameRepository", "delete failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}