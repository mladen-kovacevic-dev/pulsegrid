import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface IMatchPlayerAPIService {
  getByMatchId(matchId: number): Promise<ApiResponse<MatchPlayerDto[]>>;
  add(matchId: number, payload: {
    userId: number;
    teamId: number;
    performanceNotes?: string | null;
  }): Promise<ApiResponse<MatchPlayerDto>>;
}
