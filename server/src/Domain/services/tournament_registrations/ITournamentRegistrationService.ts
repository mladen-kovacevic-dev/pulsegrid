import { TournamentRegistration } from "../../models/TournamentRegistration";

export interface ITournamentRegistrationService {
  register(teamId: number, tournamentId: number, userId: number): Promise<{ success: boolean; message: string; registration: TournamentRegistration }>;
  getByTournamentId(tournamentId: number): Promise<TournamentRegistration[]>;
  getByTeamId(teamId: number): Promise<TournamentRegistration[]>;
  updateStatus(teamId: number, tournamentId: number, status: string, seed?: number | null): Promise<boolean>;
}