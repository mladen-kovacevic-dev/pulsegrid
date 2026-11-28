import type { TeamDto } from "../../models/teams/TeamDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITeamAPIService {
  getAll(page?: number, limit?: number): Promise<ApiResponse<{ items: TeamDto[]; total: number; page: number; limit: number }>>;
  getById(id: number): Promise<ApiResponse<TeamDto>>;
  create(payload: {
    name: string;
    tag: string;
    logo?: string | null;
    description?: string | null;
  }): Promise<ApiResponse<TeamDto>>;
  delete(id: number): Promise<ApiResponse<void>>;
  leave(id: number): Promise<ApiResponse<void>>;
  transferCaptaincy(id: number, toUserId: number): Promise<ApiResponse<void>>;
}