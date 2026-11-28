import type { TournamentDto } from "../../models/tournaments/TournamentDto.ts";
import type { MatchDto } from "../../models/matches/MatchDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITournamentAPIService {
  getAll(page?: number, limit?: number): Promise<ApiResponse<{ items: TournamentDto[]; total: number; page: number; limit: number }>>;
  getById(id: number): Promise<ApiResponse<TournamentDto>>;
  create(payload: {
    gameId: number;
    name: string;
    format: string;
    maxTeams?: number;
    registrationDeadline: string;
    startDate: string;
    prizePool?: number;
  }): Promise<ApiResponse<TournamentDto>>;
  generateBracket(id: number): Promise<ApiResponse<MatchDto[]>>;
  update(id: number, payload: {
    gameId: number;
    name: string;
    format: string;
    maxTeams?: number;
    registrationDeadline: string;
    startDate: string;
    prizePool?: number;
  }): Promise<ApiResponse<TournamentDto>>;
  delete(id: number): Promise<ApiResponse<void>>;
  updateStatus(id: number, status: string): Promise<ApiResponse<void>>;
}
