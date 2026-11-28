import { RowDataPacket, ResultSetHeader } from "mysql2";
import { ITeamInvitationRepository } from "../../../Domain/repositories/team_invitations/ITeamInvitationRepository";
import { TeamInvitation } from "../../../Domain/models/TeamInvitation";
import { DbManager } from "../../connection/DbConnectionPool";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";

function hasErrorCode(err: unknown): err is { code: string } {
  return typeof err === "object" && err !== null && "code" in err && typeof (err as { code?: string }).code === "string";
}

export class TeamInvitationRepository implements ITeamInvitationRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) { }

  private map(r: RowDataPacket): TeamInvitation {
    return new TeamInvitation(
      r.id,
      r.team_id,
      r.invited_by,
      r.invited_user,
      r.status,
      r.created_at ? new Date(r.created_at) : new Date(),
      r.updated_at ? new Date(r.updated_at) : new Date()
    );
  }

  async create(invitation: TeamInvitation): Promise<TeamInvitation> {
    const res = await this.db.getWriteConnection();
    if (!res) return new TeamInvitation();
    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO team_invitations (team_id, invited_by, invited_user, status)
         VALUES (?, ?, ?, ?)`,
        [invitation.teamId, invitation.invitedBy, invitation.invitedUser, invitation.status]
      );
      if (result.insertId === 0) return new TeamInvitation();
      return new TeamInvitation(result.insertId, invitation.teamId, invitation.invitedBy, invitation.invitedUser, invitation.status);
    } catch (err: unknown) {
      if (hasErrorCode(err) && err.code === "ER_DUP_ENTRY") {
        this.logger.error("TeamInvitationRepository", "duplicate invitation", err);
      } else {
        this.logger.error("TeamInvitationRepository", "create failed", err);
      }
      return new TeamInvitation();
    } finally { res.conn.release(); }
  }

  async findByInvitedUser(invitedUser: number): Promise<TeamInvitation[]> {
    const res = await this.db.getWriteConnection();
    if (!res) return [];

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM team_invitations WHERE invited_user = ? ORDER BY created_at DESC`,
        [invitedUser]
      );

      return rows.map((r) => this.map(r));
    } catch (err: unknown) {
      this.logger.error("TeamInvitationRepository", "findByInvitedUser failed", err);
      return [];
    } finally {
      res.conn.release();
    }
  }

  async updateStatus(invitationId: number, invitedUser: number, status: string): Promise<TeamInvitation> {
    const res = await this.db.getWriteConnection();
    if (!res) return new TeamInvitation();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `UPDATE team_invitations
         SET status = ?
         WHERE id = ? AND invited_user = ?`,
        [status, invitationId, invitedUser]
      );

      if (result.affectedRows === 0) return new TeamInvitation();

      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT * FROM team_invitations WHERE id = ? AND invited_user = ? LIMIT 1`,
        [invitationId, invitedUser]
      );

      return rows.length > 0 ? this.map(rows[0]) : new TeamInvitation();
    } catch (err: unknown) {
      this.logger.error("TeamInvitationRepository", "updateStatus failed", err);
      return new TeamInvitation();
    } finally {
      res.conn.release();
    }
  }
}