import type { HealthStatusDto, LbStatusDto } from "../../types/health/HealthTypes";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IHealthAPIService {
  getDbStatus(token: string): Promise<ApiResponse<HealthStatusDto>>;
  runCheck(token: string): Promise<ApiResponse<HealthStatusDto>>;
  getLbStatus(): Promise<ApiResponse<LbStatusDto>>;
}

