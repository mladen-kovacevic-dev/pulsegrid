import type { GameDto } from "../../models/games/GameDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IGameAPIService {
  getAll(page?: number, limit?: number): Promise<ApiResponse<{ items: GameDto[]; total: number; page: number; limit: number }>>;
  getById(id: number): Promise<ApiResponse<GameDto>>;
  create(payload: {
    name: string;
    logo?: string | null;
    genre?: string | null;
    maxPlayersPerTeam?: number;
  }): Promise<ApiResponse<GameDto>>;
  update(id: number, payload: { name: string; logo?: string | null; genre?: string | null; maxPlayersPerTeam?: number }): Promise<ApiResponse<GameDto>>;
  delete(id: number): Promise<ApiResponse<void>>;
}