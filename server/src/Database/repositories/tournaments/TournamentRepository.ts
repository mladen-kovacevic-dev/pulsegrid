import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITournamentRepository } from "../../../Domain/repositories/tournaments/ITournamentRepository";
import { Tournament } from "../../../Domain/models/Tournament";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

const safeInt = (n: number): number => Math.max(0, Math.floor(n));

export class TournamentRepository implements ITournamentRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): Tournament {
    return new Tournament(
      r.id,
      r.game_id,
      r.name,
      r.format,
      r.max_teams,
      r.registration_deadline ? new Date(r.registration_deadline) : new Date(),
      r.start_date ? new Date(r.start_date) : new Date(),
      r.prize_pool ?? 0,
      r.status,
      r.created_at ? new Date(r.created_at) : new Date(),
      r.updated_at ? new Date(r.updated_at) : new Date(),
      r.game_name ?? "",
      r.registered_teams ?? 0
    );
  }

  async create(tournament: Tournament): Promise<Tournament> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Tournament();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO tournaments (game_id, name, format, max_teams, registration_deadline, start_date, prize_pool, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tournament.gameId,
          tournament.name,
          tournament.format,
          tournament.maxTeams,
          tournament.registrationDeadline,
          tournament.startDate,
          tournament.prizePool,
          tournament.status,
        ]
      );

      if (result.insertId === 0) return new Tournament();

      return new Tournament(
        result.insertId,
        tournament.gameId,
        tournament.name,
        tournament.format,
        tournament.maxTeams,
        tournament.registrationDeadline,
        tournament.startDate,
        tournament.prizePool,
        tournament.status
      );
    } catch (err: unknown) {
      this.logger.error("TournamentRepository", "create failed", err);
      return new Tournament();
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<Tournament> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Tournament();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           t.*,
           g.name AS game_name,
           (
             SELECT COUNT(*)
             FROM tournament_registrations tr
             WHERE tr.tournament_id = t.id AND tr.status <> 'disqualified'
           ) AS registered_teams
         FROM tournaments t
         LEFT JOIN games g ON g.id = t.game_id
         WHERE t.id = ?
         LIMIT 1`,
        [id]
      );

      return rows.length > 0 ? this.map(rows[0]) : new Tournament();
    } catch (err: unknown) {
      this.logger.error("TournamentRepository", "findById failed", err);
      return new Tournament();
    } finally {
      res.conn.release();
    }
  }

  async findAll(page: number, limit: number): Promise<{ tournaments: Tournament[]; total: number }> {
    const res = await this.db.getWriteConnection();
    if (!res) return { tournaments: [], total: 0 };

    const offset = safeInt((page - 1) * limit);
    const lim = safeInt(limit);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           t.*,
           g.name AS game_name,
           (
             SELECT COUNT(*)
             FROM tournament_registrations tr
             WHERE tr.tournament_id = t.id AND tr.status <> 'disqualified'
           ) AS registered_teams
         FROM tournaments t
         LEFT JOIN games g ON g.id = t.game_id
         ORDER BY t.id DESC
         LIMIT ${lim} OFFSET ${offset}`
      );

      const [cnt] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as total
         FROM tournaments`
      );

      return {
        tournaments: rows.map((r) => this.map(r)),
        total: cnt[0]?.total ?? 0,
      };
    } catch (err: unknown) {
      this.logger.error("TournamentRepository", "findAll failed", err);
      return { tournaments: [], total: 0 };
    } finally {
      res.conn.release();
    }
  }
  async update(tournament: Tournament): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournaments SET game_id = ?, name = ?, format = ?, max_teams = ?, registration_deadline = ?, start_date = ?, prize_pool = ?, status = ? WHERE id = ?`,
        [tournament.gameId, tournament.name, tournament.format, tournament.maxTeams, tournament.registrationDeadline, tournament.startDate, tournament.prizePool, tournament.status, tournament.id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("TournamentRepository", "update failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async delete(id: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM tournaments WHERE id = ?`, [id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("TournamentRepository", "delete failed", err);
      return false;
    } finally { res.conn.release(); }
  }
  async updateStatus(id: number, status: string): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournaments SET status = ? WHERE id = ?`, [status, id]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("TournamentRepository", "updateStatus failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
