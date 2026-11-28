import { AuditLogDto } from "../../DTOs/audit_log/AuditLogDto";
import { PaginatedListDto } from "../../DTOs/games/PaginatedListDto";

export interface IAuditLogService {
  log(input: {
    userId?: number | null;
    action: string;
    entity?: string | null;
    entityId?: number | null;
    meta?: unknown;
    ipAddress?: string | null;
  }): Promise<void>;
  getAll(page?: number, limit?: number): Promise<PaginatedListDto<AuditLogDto>>;
}
