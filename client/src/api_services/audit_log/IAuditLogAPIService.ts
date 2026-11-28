import type { AuditLogDto } from "../../models/audit/AuditLogDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IAuditLogAPIService {
  getAll(page?: number, limit?: number): Promise<ApiResponse<{ items: AuditLogDto[]; total: number; page: number; limit: number }>>;
}
