import { AuditLog } from "../../models/AuditLog";

export interface IAuditLogRepository {
  create(log: AuditLog): Promise<AuditLog>;
  findAll(page: number, limit: number): Promise<{ logs: AuditLog[]; total: number }>;
}
