import type { MatchDto } from "../../models/matches/MatchDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IMatchAPIService {
  getByTournamentId(tournamentId: number): Promise<ApiResponse<MatchDto[]>>;
  getById(id: number): Promise<ApiResponse<MatchDto>>;
  getMe(): Promise<ApiResponse<MatchDto[]>>;
  create(payload: {
    tournamentId: number;
    team1Id: number;
    team2Id: number;
    round?: number;
    scheduledAt?: string | null;
  }): Promise<ApiResponse<MatchDto>>;
  updateResult(id: number, payload: { score: string; winnerId: number }): Promise<ApiResponse<void>>;
}