import { ResultSetHeader, RowDataPacket } from "mysql2";
import { Match } from "../../../Domain/models/Match";
import { IMatchRepository } from "../../../Domain/repositories/matches/IMatchRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

export class MatchRepository implements IMatchRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): Match {
    return new Match(
      r.id,
      r.tournamentId,
      r.team1Id,
      r.team2Id,
      r.round,
      r.score ?? null,
      r.status,
      r.winnerId ?? null,
      r.scheduledAt ? new Date(r.scheduledAt) : null,
      r.createdAt ? new Date(r.createdAt) : new Date(),
      r.updatedAt ? new Date(r.updatedAt) : new Date(),
    );
  }

  async create(match: Match): Promise<Match> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Match();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO matches (tournament_id, team1_id, team2_id, round, scheduled_at)
         VALUES (?, ?, ?, ?, ?)`,
        [match.tournamentId, match.team1Id, match.team2Id, match.round, match.scheduledAt],
      );

      if (result.insertId === 0) return new Match();
      return new Match(
        result.insertId,
        match.tournamentId,
        match.team1Id,
        match.team2Id,
        match.round,
        null,
        "scheduled",
        null,
        match.scheduledAt,
      );
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "create failed", err);
      return new Match();
    } finally {
      res.conn.release();
    }
  }

  async createMany(matches: Match[]): Promise<Match[]> {
    if (matches.length === 0) return [];

    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const created: Match[] = [];

      for (const match of matches) {
        const [result] = await res.conn.execute<ResultSetHeader>(
          `INSERT INTO matches (tournament_id, team1_id, team2_id, round, scheduled_at)
           VALUES (?, ?, ?, ?, ?)`,
          [match.tournamentId, match.team1Id, match.team2Id, match.round, match.scheduledAt],
        );

        if (result.insertId === 0) continue;

        created.push(
          new Match(
            result.insertId,
            match.tournamentId,
            match.team1Id,
            match.team2Id,
            match.round,
            null,
            "scheduled",
            null,
            match.scheduledAt,
          ),
        );
      }

      return created;
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "createMany failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findByTournamentId(tournamentId: number): Promise<Match[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           id,
           tournament_id AS tournamentId,
           team1_id AS team1Id,
           team2_id AS team2Id,
           round,
           score,
           status,
           winner_id AS winnerId,
           scheduled_at AS scheduledAt,
           created_at AS createdAt,
           updated_at AS updatedAt
         FROM matches
         WHERE tournament_id = ?
         ORDER BY round ASC, scheduled_at ASC, id ASC`,
        [tournamentId],
      );
      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "findByTournamentId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<Match> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Match();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           id,
           tournament_id AS tournamentId,
           team1_id AS team1Id,
           team2_id AS team2Id,
           round,
           score,
           status,
           winner_id AS winnerId,
           scheduled_at AS scheduledAt,
           created_at AS createdAt,
           updated_at AS updatedAt
         FROM matches
         WHERE id = ?
         LIMIT 1`,
        [id],
      );
      return rows.length > 0 ? this.map(rows[0]) : new Match();
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "findById failed", err);
      return new Match();
    } finally {
      res.conn.release();
    }
  }

  async existsByTournamentId(tournamentId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM matches WHERE tournament_id = ?`,
        [tournamentId],
      );

      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "existsByTournamentId failed", err);
      return false;
    } finally {
      res.conn.release();
    }
  }
  async findByUserId(userId: number): Promise<Match[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];
    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT DISTINCT
           m.id,
           m.tournament_id AS tournamentId,
           m.team1_id AS team1Id,
           m.team2_id AS team2Id,
           m.round,
           m.score,
           m.status,
           m.winner_id AS winnerId,
           m.scheduled_at AS scheduledAt,
           m.created_at AS createdAt,
           m.updated_at AS updatedAt
         FROM matches m
         INNER JOIN match_players mp ON mp.match_id = m.id
         WHERE mp.user_id = ?
         ORDER BY m.created_at DESC`,
        [userId],
      );
      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "findByUserId failed", err);
      return [];
    } finally { res.conn.release(); }
  }
  async updateResult(id: number, score: string, winnerId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE matches SET score = ?, winner_id = ?, status = 'completed' WHERE id = ?`,
        [score, winnerId, id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("MatchRepository", "updateResult failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
