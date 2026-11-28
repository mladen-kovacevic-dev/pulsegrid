import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITournamentRegistrationRepository } from "../../../Domain/repositories/tournament_registrations/ITournamentRegistrationRepository";
import { TournamentRegistration } from "../../../Domain/models/TournamentRegistration";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class TournamentRegistrationRepository implements ITournamentRegistrationRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): TournamentRegistration {
    return new TournamentRegistration(
      r.team_id,
      r.tournament_id,
      r.registered_at ? new Date(r.registered_at) : new Date(),
      r.status,
      r.seed ?? null
    );
  }

  async register(registration: TournamentRegistration): Promise<TournamentRegistration> {
    const res = await this.db.getWriteConnection();
    if (!res) return new TournamentRegistration();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO tournament_registrations (team_id, tournament_id, status)
         VALUES (?, ?, ?)`,
        [registration.teamId, registration.tournamentId, registration.status]
      );

      if (result.affectedRows === 0) return new TournamentRegistration();

      return new TournamentRegistration(
        registration.teamId,
        registration.tournamentId,
        new Date(),
        registration.status,
        null
      );
    } catch (err: unknown) {
      this.logger.error("TournamentRegistrationRepository", "register failed", err);
      return new TournamentRegistration();
    } finally {
      res.conn.release();
    }
  }

  async findByTournamentId(tournamentId: number): Promise<TournamentRegistration[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM tournament_registrations WHERE tournament_id = ? ORDER BY registered_at ASC`,
        [tournamentId]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("TournamentRegistrationRepository", "findByTournamentId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findByTeamId(teamId: number): Promise<TournamentRegistration[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM tournament_registrations WHERE team_id = ? ORDER BY registered_at ASC`,
        [teamId]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("TournamentRegistrationRepository", "findByTeamId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async exists(teamId: number, tournamentId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as cnt FROM tournament_registrations WHERE team_id = ? AND tournament_id = ?`,
        [teamId, tournamentId]
      );

      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err: unknown) {
      this.logger.error("TournamentRegistrationRepository", "exists failed", err);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async updateStatus(teamId: number, tournamentId: number, status: string, seed?: number | null): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE tournament_registrations SET status = ?, seed = ? WHERE team_id = ? AND tournament_id = ?`,
        [status, seed ?? null, teamId, tournamentId]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("TournamentRegistrationRepository", "updateStatus failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}