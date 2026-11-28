import { ResultSetHeader, RowDataPacket } from "mysql2";
import { MatchPlayer } from "../../../Domain/models/MatchPlayer";
import { IMatchPlayerRepository } from "../../../Domain/repositories/match_players/IMatchPlayerRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export class MatchPlayerRepository implements IMatchPlayerRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): MatchPlayer {
    return new MatchPlayer(
      r.user_id,
      r.match_id,
      r.team_id,
      r.performance_notes ?? null,
      r.username ?? "",
    );
  }

  async add(player: MatchPlayer): Promise<MatchPlayer> {
    const res = await this.db.getWriteConnection();
    if (!res) return new MatchPlayer();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO match_players (user_id, match_id, team_id, performance_notes)
         VALUES (?, ?, ?, ?)`,
        [player.userId, player.matchId, player.teamId, player.performanceNotes],
      );

      if (result.affectedRows === 0) return new MatchPlayer();

      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT mp.user_id, mp.match_id, mp.team_id, mp.performance_notes, u.username
         FROM match_players mp
         INNER JOIN users u ON u.id = mp.user_id
         WHERE mp.user_id = ? AND mp.match_id = ?`,
        [player.userId, player.matchId]
      );

      return rows.length > 0 ? this.map(rows[0]) : player;
    } catch (err: unknown) {
      this.logger.error("MatchPlayerRepository", "add failed", err);
      return new MatchPlayer();
    } finally {
      res.conn.release();
    }
  }

  async findByMatchId(matchId: number): Promise<MatchPlayer[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           mp.user_id,
           mp.match_id,
           mp.team_id,
           mp.performance_notes,
           u.username
         FROM match_players mp
         INNER JOIN users u ON u.id = mp.user_id
         WHERE mp.match_id = ?
         ORDER BY mp.team_id ASC, u.username ASC`,
        [matchId],
      );

      return rows.map((row) => this.map(row));
    } catch (err: unknown) {
      this.logger.error("MatchPlayerRepository", "findByMatchId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }
}
