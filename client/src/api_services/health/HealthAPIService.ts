import axios from "axios";
import type { ApiResponse, IHealthAPIService } from "./IHealthAPIService";
import type { HealthStatusDto, LbStatusDto } from "../../types/health/HealthTypes";

const BASE = import.meta.env.VITE_API_URL + "health/db";

const authHeader = (token: string) => ({ Authorization: `Bearer ${token}` });

const err = <T>(e: Error, fallback: string): ApiResponse<T> => ({
  success: false,
  message: axios.isAxiosError(e)
    ? (e.response?.data as { message?: string })?.message ?? fallback
    : fallback,
});

export const healthApi: IHealthAPIService = {
  async getDbStatus(token) {
    return axios
      .get<ApiResponse<HealthStatusDto>>(BASE, { headers: authHeader(token) })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load database status"));
  },

  async runCheck(token) {
    return axios
      .post<ApiResponse<HealthStatusDto>>(`${BASE}/check`, undefined, { headers: authHeader(token) })
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to run health check"));
  },
  async getLbStatus() {
    const LB_URL = import.meta.env.VITE_LB_URL ?? "http://localhost:4000";
    return axios
      .get<ApiResponse<LbStatusDto>>(`${LB_URL}/api/health/api`)
      .then((r) => r.data)
      .catch((e) => err(e, "Failed to load API nodes status"));
  },
};
