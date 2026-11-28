import { ITournamentRegistrationService } from "../../Domain/services/tournament_registrations/ITournamentRegistrationService";
import { ITournamentRegistrationRepository } from "../../Domain/repositories/tournament_registrations/ITournamentRegistrationRepository";
import { TournamentRegistration } from "../../Domain/models/TournamentRegistration";
import { ITeamMemberRepository } from "../../Domain/repositories/team_members/ITeamMemberRepository";
import { ITournamentRepository } from "../../Domain/repositories/tournaments/ITournamentRepository";

export class TournamentRegistrationService implements ITournamentRegistrationService {
  public constructor(
    private readonly registrationRepo: ITournamentRegistrationRepository,
    private readonly tournamentRepo: ITournamentRepository,
    private readonly teamMemberRepo: ITeamMemberRepository,
  ) {}

  async register(teamId: number, tournamentId: number, userId: number): Promise<{ success: boolean; message: string; registration: TournamentRegistration }> {
    const tournament = await this.tournamentRepo.findById(tournamentId);
    if (tournament.id === 0) {
      return { success: false, message: "Tournament not found", registration: new TournamentRegistration() };
    }

    if (tournament.status !== "upcoming" && tournament.status !== "registration_open") {
      return { success: false, message: "Tournament registrations are not open", registration: new TournamentRegistration() };
    }

    if (new Date(tournament.registrationDeadline).getTime() < Date.now()) {
      return { success: false, message: "Rok prijave je istekao", registration: new TournamentRegistration() };
    }

    const isCaptain = await this.teamMemberRepo.isCaptain(teamId, userId);
    if (!isCaptain) {
      return { success: false, message: "Only team captain can register the team", registration: new TournamentRegistration() };
    }

    const memberCount = await this.teamMemberRepo.countByTeamId(teamId);
    if (memberCount < 1) {
      return { success: false, message: "Team must have members before registration", registration: new TournamentRegistration() };
    }

    const alreadyExists = await this.registrationRepo.exists(teamId, tournamentId);
    if (alreadyExists) {
      return { success: false, message: "Tim je vec prijavljen na ovaj turnir", registration: new TournamentRegistration() };
    }

    const activeRegistrations = (await this.registrationRepo.findByTournamentId(tournamentId))
      .filter((registration) => registration.status !== "disqualified");
    if (activeRegistrations.length >= tournament.maxTeams) {
      return { success: false, message: "Tournament is full", registration: new TournamentRegistration() };
    }

    const registration = await this.registrationRepo.register(
      new TournamentRegistration(teamId, tournamentId, new Date(), "pending", null)
    );

    return registration.teamId === 0
      ? { success: false, message: "Failed to register team", registration }
      : { success: true, message: "Team registered", registration };
  }

  async getByTournamentId(tournamentId: number): Promise<TournamentRegistration[]> {
    return this.registrationRepo.findByTournamentId(tournamentId);
  }

  async getByTeamId(teamId: number): Promise<TournamentRegistration[]> {
    return this.registrationRepo.findByTeamId(teamId);
  }

  async updateStatus(teamId: number, tournamentId: number, status: string, seed?: number | null): Promise<boolean> {
    return this.registrationRepo.updateStatus(teamId, tournamentId, status, seed ?? null);
  }
}
