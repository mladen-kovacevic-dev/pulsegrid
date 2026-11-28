import axios from "axios";
import { readItem } from "../../helpers/local_storage";
import type { AuditLogDto } from "../../models/audit/AuditLogDto";
import type { ApiResponse, IAuditLogAPIService } from "./IAuditLogAPIService";

const BASE = import.meta.env.VITE_API_URL + "audit-log";

const authHeader = () => {
  const token = readItem("authToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const err = <T>(e: Error, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const auditLogApi: IAuditLogAPIService = {
  async getAll(page = 1, limit = 50) {
    return axios
      .get<ApiResponse<{ items: AuditLogDto[]; total: number; page: number; limit: number }>>(`${BASE}?page=${page}&limit=${limit}`, { headers: authHeader() })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load audit log"));
  },
};
