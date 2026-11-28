import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITeamMemberRepository } from "../../../Domain/repositories/team_members/ITeamMemberRepository";
import { TeamMember } from "../../../Domain/models/TeamMember";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

export class TeamMemberRepository implements ITeamMemberRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): TeamMember {
    return new TeamMember(
      r.team_id,
      r.user_id,
      r.role,
      r.joined_at ? new Date(r.joined_at) : new Date()
    );
  }

  async add(member: TeamMember): Promise<TeamMember> {
    const res = await this.db.getWriteConnection();
    if (!res) return new TeamMember();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO team_members (team_id, user_id, role)
         VALUES (?, ?, ?)`,
        [member.teamId, member.userId, member.role]
      );

      if (result.affectedRows === 0) return new TeamMember();

      return new TeamMember(
        member.teamId,
        member.userId,
        member.role,
        new Date()
      );
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "add failed", err);
      return new TeamMember();
    } finally {
      res.conn.release();
    }
  }

  async findByTeamId(teamId: number): Promise<TeamMember[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM team_members WHERE team_id = ? ORDER BY joined_at ASC`,
        [teamId]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "findByTeamId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async findByUserId(userId: number): Promise<TeamMember[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM team_members WHERE user_id = ? ORDER BY joined_at ASC`,
        [userId]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "findByUserId failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async isCaptain(teamId: number, userId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt
         FROM team_members
         WHERE team_id = ? AND user_id = ? AND role = 'captain'`,
        [teamId, userId]
      );

      return (rows[0]?.cnt ?? 0) > 0;
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "isCaptain failed", err);
      return false;
    } finally {
      res.conn.release();
    }
  }

  async countByTeamId(teamId: number): Promise<number> {
    const res = await this.db.getWriteConnection();
    if (!res) return 0;

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM team_members WHERE team_id = ?`,
        [teamId]
      );

      return rows[0]?.cnt ?? 0;
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "countByTeamId failed", err);
      return 0;
    } finally {
      res.conn.release();
    }
  }
  async removeMember(teamId: number, userId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `DELETE FROM team_members WHERE team_id = ? AND user_id = ?`,
        [teamId, userId]
      );
      return result.affectedRows > 0;
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "removeMember failed", err);
      return false;
    } finally { res.conn.release(); }
  }

  async transferCaptaincy(teamId: number, fromUserId: number, toUserId: number): Promise<boolean> {
    const res = await this.db.getWriteConnection();
    if (!res) return false;
    try {
      await res.conn.execute(
        `UPDATE team_members SET role = 'member' WHERE team_id = ? AND user_id = ?`,
        [teamId, fromUserId]
      );
      await res.conn.execute(
        `UPDATE team_members SET role = 'captain' WHERE team_id = ? AND user_id = ?`,
        [teamId, toUserId]
      );
      return true;
    } catch (err: unknown) {
      this.logger.error("TeamMemberRepository", "transferCaptaincy failed", err);
      return false;
    } finally { res.conn.release(); }
  }
}
