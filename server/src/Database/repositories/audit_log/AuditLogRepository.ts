import { ResultSetHeader, RowDataPacket } from "mysql2";
import { AuditLog } from "../../../Domain/models/AuditLog";
import { IAuditLogRepository } from "../../../Domain/repositories/audit_log/IAuditLogRepository";
import { ILoggerService } from "../../../Domain/services/logger/ILoggerService";
import { DbManager } from "../../connection/DbConnectionPool";

const safeInt = (n: number): number => Math.max(0, Math.floor(n));

export class AuditLogRepository implements IAuditLogRepository {
  public constructor(
    private readonly db: DbManager,
    private readonly logger: ILoggerService,
  ) {}

  private map(r: RowDataPacket): AuditLog {
    return new AuditLog(
      r.id,
      r.userId ?? null,
      r.action,
      r.entity ?? null,
      r.entityId ?? null,
      r.meta ? JSON.stringify(r.meta) : null,
      r.ipAddress ?? null,
      r.createdAt ? new Date(r.createdAt) : new Date(),
    );
  }

  async create(log: AuditLog): Promise<AuditLog> {
    const res = await this.db.getWriteConnection();
    if (!res) return new AuditLog();

    try {
      const [result] = await res.conn.execute<ResultSetHeader>(
        `INSERT INTO audit_log (user_id, action, entity, entity_id, meta, ip_address)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [log.userId, log.action, log.entity, log.entityId, log.meta, log.ipAddress],
      );

      if (result.insertId === 0) return new AuditLog();
      return new AuditLog(result.insertId, log.userId, log.action, log.entity, log.entityId, log.meta, log.ipAddress);
    } catch (err: unknown) {
      this.logger.error("AuditLogRepository", "create failed", err);
      return new AuditLog();
    } finally {
      res.conn.release();
    }
  }

  async findAll(page: number, limit: number): Promise<{ logs: AuditLog[]; total: number }> {
    const res = await this.db.getWriteConnection();
    if (!res) return { logs: [], total: 0 };

    const offset = safeInt((page - 1) * limit);
    const lim = safeInt(limit);

    try {
      const [rows] = await res.conn.execute<RowDataPacket[]>(
        `SELECT
           id,
           user_id AS userId,
           action,
           entity,
           entity_id AS entityId,
           meta,
           ip_address AS ipAddress,
           created_at AS createdAt
         FROM audit_log
         ORDER BY created_at DESC
         LIMIT ${lim} OFFSET ${offset}`,
      );
      const [cnt] = await res.conn.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM audit_log`);
      return { logs: rows.map((r) => this.map(r)), total: cnt[0]?.total ?? 0 };
    } catch (err: unknown) {
      this.logger.error("AuditLogRepository", "findAll failed", err);
      return { logs: [], total: 0 };
    } finally {
      res.conn.release();
    }
  }
}
