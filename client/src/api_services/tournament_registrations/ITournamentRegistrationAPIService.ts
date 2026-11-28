export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface TournamentRegistrationDto {
  teamId: number;
  tournamentId: number;
  registeredAt: string | Date;
  status: string;
  seed: number | null;
}

export interface ITournamentRegistrationAPIService {
  register(tournamentId: number, teamId: number): Promise<ApiResponse<TournamentRegistrationDto>>;
  getByTournamentId(tournamentId: number): Promise<ApiResponse<TournamentRegistrationDto[]>>;
  updateStatus(tournamentId: number, teamId: number, status: string, seed?: number | null): Promise<ApiResponse<void>>;
}