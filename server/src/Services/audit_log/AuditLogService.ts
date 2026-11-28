import { AuditLogDto } from "../../Domain/DTOs/audit_log/AuditLogDto";
import { PaginatedListDto } from "../../Domain/DTOs/games/PaginatedListDto";
import { AuditLog } from "../../Domain/models/AuditLog";
import { IAuditLogRepository } from "../../Domain/repositories/audit_log/IAuditLogRepository";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";

export class AuditLogService implements IAuditLogService {
  public constructor(private readonly auditRepo: IAuditLogRepository) {}

  private toDto(log: AuditLog): AuditLogDto {
    return new AuditLogDto(log.id, log.userId, log.action, log.entity, log.entityId, log.meta, log.ipAddress, log.createdAt);
  }

  async log(input: {
    userId?: number | null;
    action: string;
    entity?: string | null;
    entityId?: number | null;
    meta?: unknown;
    ipAddress?: string | null;
  }): Promise<void> {
    await this.auditRepo.create(
      new AuditLog(
        0,
        input.userId ?? null,
        input.action,
        input.entity ?? null,
        input.entityId ?? null,
        input.meta === undefined ? null : JSON.stringify(input.meta),
        input.ipAddress ?? null,
      ),
    );
  }

  async getAll(page = 1, limit = 50): Promise<PaginatedListDto<AuditLogDto>> {
    const { logs, total } = await this.auditRepo.findAll(page, limit);
    return new PaginatedListDto(logs.map((log) => this.toDto(log)), total, page, limit);
  }
}
