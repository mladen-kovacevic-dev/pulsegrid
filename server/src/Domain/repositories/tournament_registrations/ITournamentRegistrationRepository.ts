import { TournamentRegistration } from "../../models/TournamentRegistration";

export interface ITournamentRegistrationRepository {
  register(registration: TournamentRegistration): Promise<TournamentRegistration>;
  findByTournamentId(tournamentId: number): Promise<TournamentRegistration[]>;
  findByTeamId(teamId: number): Promise<TournamentRegistration[]>;
  exists(teamId: number, tournamentId: number): Promise<boolean>;
  updateStatus(teamId: number, tournamentId: number, status: string, seed?: number | null): Promise<boolean>;
}