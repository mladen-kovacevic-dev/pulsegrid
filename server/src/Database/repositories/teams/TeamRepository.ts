import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITeamRepository } from "../../../Domain/repositories/teams/ITeamRepository";
import { Team } from "../../../Domain/models/Team";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

const safeInt = (n: number): number => Math.max(0, Math.floor(n));

export class TeamRepository implements ITeamRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): Team {
    return new Team(
      r.id,
      r.name,
      r.tag,
      r.logo ?? null,
      r.description ?? null,
      r.created_by,
      r.created_at ? new Date(r.created_at) : new Date(),
      r.updated_at ? new Date(r.updated_at) : new Date()
    );
  }

  async create(team: Team): Promise<Team> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Team();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO teams (name, tag, logo, description, created_by)
         VALUES (?, ?, ?, ?, ?)`,
        [
          team.name,
          team.tag,
          team.logo ?? null,
          team.description ?? null,
          team.createdBy,
        ]
      );

      if (result.insertId === 0) return new Team();

      return new Team(
        result.insertId,
        team.name,
        team.tag,
        team.logo,
        team.description,
        team.createdBy
      );
    } catch (err: unknown) {
      this.logger.error("TeamRepository", "create failed", err);
      return new Team();
    } finally {
      res.conn.release();
    }
  }

  async findById(id: number): Promise<Team> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Team();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM teams WHERE id = ?`,
        [id]
      );

      return rows.length > 0 ? this.map(rows[0]) : new Team();
    } catch (err: unknown) {
      this.logger.error("TeamRepository", "findById failed", err);
      return new Team();
    } finally {
      res.conn.release();
    }
  }

  async findByTag(tag: string): Promise<Team> {
    const res = await this.db.getWriteConnection();
    if (!res) return new Team();

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM teams WHERE tag = ? LIMIT 1`,
        [tag]
      );

      return rows.length > 0 ? this.map(rows[0]) : new Team();
    } catch (err: unknown) {
      this.logger.error("TeamRepository", "findByTag failed", err);
      return new Team();
    } finally {
      res.conn.release();
    }
  }

  async findAll(page: number, limit: number): Promise<{ teams: Team[]; total: number }> {
    const res = await this.db.getWriteConnection();
    if (!res) return { teams: [], total: 0 };

    const offset = safeInt((page - 1) * limit);
    const lim = safeInt(limit);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT *
         FROM teams
         ORDER BY id DESC
         LIMIT ${lim} OFFSET ${offset}`
      );

      const [cnt] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) as total
         FROM teams`
      );

      return {
        teams: rows.map((r) => this.map(r)),
        total: cnt[0]?.total ?? 0,
      };
    } catch (err: unknown) {
      this.logger.error("TeamRepository", "findAll failed", err);
      return { teams: [], total: 0 };
    } finally {
      res.conn.release();
    }
  }

  async findByUserId(userId: number): Promise<Team[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT t.*
         FROM teams t
         INNER JOIN team_members tm ON tm.team_id = t.id
         WHERE tm.user_id = ?
         ORDER BY t.id DESC`,
        [userId]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("TeamRepository", "findByUserId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }
  async delete(id: number): Promise<boolean> {
  const res = await this.db.getWriteConnection();
  if (!res) return false;
  try {
    const [result] = await res.conn.execute<ResultSetHeader>(
      `DELETE FROM teams WHERE id = ?`, [id]
    );
    return result.affectedRows > 0;
  } catch (err: unknown) {
    this.logger.error("TeamRepository", "delete failed", err);
    return false;
  } finally { res.conn.release(); }
}
}
