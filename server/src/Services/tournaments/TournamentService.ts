import { ITournamentService } from "../../Domain/services/tournaments/ITournamentService";
import { ITournamentRepository } from "../../Domain/repositories/tournaments/ITournamentRepository";
import { TournamentDto } from "../../Domain/DTOs/tournaments/TournamentDto";
import { CreateTournamentDto } from "../../Domain/DTOs/tournaments/CreateTournamentDto";
import { PaginatedListDto } from "../../Domain/DTOs/games/PaginatedListDto";
import { MatchDto } from "../../Domain/DTOs/matches/MatchDto";
import { Match } from "../../Domain/models/Match";
import { Tournament } from "../../Domain/models/Tournament";
import { IMatchRepository } from "../../Domain/repositories/matches/IMatchRepository";
import { ITournamentRegistrationRepository } from "../../Domain/repositories/tournament_registrations/ITournamentRegistrationRepository";

export class TournamentService implements ITournamentService {
  public constructor(
    private readonly tournamentRepo: ITournamentRepository,
    private readonly registrationRepo: ITournamentRegistrationRepository,
    private readonly matchRepo: IMatchRepository,
  ) { }

  private toDto(tournament: Tournament): TournamentDto {
    return new TournamentDto(
      tournament.id, tournament.gameId, tournament.name, tournament.format,
      tournament.maxTeams, tournament.registrationDeadline, tournament.startDate,
      tournament.prizePool, tournament.status, tournament.createdAt, tournament.updatedAt,
      tournament.gameName, tournament.registeredTeams
    );
  }

  async getAll(page = 1, limit = 20): Promise<PaginatedListDto<TournamentDto>> {
    const { tournaments, total } = await this.tournamentRepo.findAll(page, limit);
    return new PaginatedListDto(tournaments.map((t) => this.toDto(t)), total, page, limit);
  }

  async getById(id: number): Promise<TournamentDto> {
    const tournament = await this.tournamentRepo.findById(id);
    if (tournament.id === 0) return new TournamentDto();
    return this.toDto(tournament);
  }

  async create(dto: CreateTournamentDto): Promise<TournamentDto> {
    const tournament = new Tournament(
      0, dto.gameId, dto.name, dto.format as Tournament["format"],
      dto.maxTeams, dto.registrationDeadline, dto.startDate, dto.prizePool, "upcoming"
    );
    const created = await this.tournamentRepo.create(tournament);
    if (created.id === 0) return new TournamentDto();
    return this.toDto(created);
  }

  async generateBracket(id: number): Promise<{ success: boolean; message: string; matches: MatchDto[] }> {
    const tournament = await this.tournamentRepo.findById(id);
    if (tournament.id === 0) {
      return { success: false, message: "Tournament not found", matches: [] };
    }

    const bracketExists = await this.matchRepo.existsByTournamentId(id);
    if (bracketExists) {
      return { success: false, message: "Bracket already generated for this tournament", matches: [] };
    }

    const registrations = (await this.registrationRepo.findByTournamentId(id)).filter(
      (r) => r.status === "confirmed"
    );

    if (registrations.length < 2) {
      return { success: false, message: "At least two confirmed teams are required", matches: [] };
    }

    const seeded = registrations.filter((r) => r.seed !== null).sort((a, b) => Number(a.seed) - Number(b.seed));
    const unseeded = this.shuffle(registrations.filter((r) => r.seed === null));
    const orderedTeamIds = [...seeded, ...unseeded].map((r) => r.teamId);

    let matches: Match[] = [];

    if (tournament.format === "round_robin") {
      matches = this.generateRoundRobin(id, orderedTeamIds);
    } else if (tournament.format === "double_elimination") {
      matches = this.generateDoubleElimination(id, orderedTeamIds);
    } else {
      // single_elimination (default)
      matches = this.generateSingleElimination(id, orderedTeamIds);
    }

    const created = await this.matchRepo.createMany(matches);
    if (created.length !== matches.length) {
      return {
        success: false,
        message: "Failed to generate complete bracket",
        matches: created.map((m) => this.matchToDto(m)),
      };
    }

    return {
      success: true,
      message: "Bracket generated",
      matches: created.map((m) => this.matchToDto(m)),
    };
  }

  private generateSingleElimination(tournamentId: number, teamIds: number[]): Match[] {
    const matches: Match[] = [];
    for (let i = 0; i + 1 < teamIds.length; i += 2) {
      matches.push(new Match(0, tournamentId, teamIds[i], teamIds[i + 1], 1, null, "scheduled", null, null));
    }
    return matches;
  }

  private generateRoundRobin(tournamentId: number, teamIds: number[]): Match[] {
    const matches: Match[] = [];
    const teams = [...teamIds];

    // Ako je neparan broj timova, dodaj "bye" (null) tim
    if (teams.length % 2 !== 0) teams.push(-1);

    const numRounds = teams.length - 1;
    const half = teams.length / 2;

    for (let round = 0; round < numRounds; round++) {
      for (let i = 0; i < half; i++) {
        const team1 = teams[i];
        const team2 = teams[teams.length - 1 - i];

        // Preskoči bye mečeve
        if (team1 !== -1 && team2 !== -1) {
          matches.push(new Match(0, tournamentId, team1, team2, round + 1, null, "scheduled", null, null));
        }
      }

      // Rotacija timova (prvi ostaje fiksan)
      const last = teams.pop()!;
      teams.splice(1, 0, last);
    }

    return matches;
  }

  private generateDoubleElimination(tournamentId: number, teamIds: number[]): Match[] {
    const matches: Match[] = [];

    // Winners bracket Round 1 — pravi mečevi
    for (let i = 0; i + 1 < teamIds.length; i += 2) {
      matches.push(new Match(0, tournamentId, teamIds[i], teamIds[i + 1], 1, null, "scheduled", null, null));
    }

    return matches;
  }

  private shuffle<T>(items: T[]): T[] {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  private matchToDto(match: Match): MatchDto {
    return new MatchDto(
      match.id, match.tournamentId, match.team1Id, match.team2Id, match.round,
      match.score, match.status, match.winnerId, match.scheduledAt,
      match.createdAt, match.updatedAt,
    );
  }

  async update(id: number, dto: CreateTournamentDto): Promise<TournamentDto> {
    const existing = await this.tournamentRepo.findById(id);
    if (existing.id === 0) return new TournamentDto();
    const updated = new Tournament(
      id, dto.gameId, dto.name, dto.format as Tournament["format"],
      dto.maxTeams, dto.registrationDeadline, dto.startDate, dto.prizePool, existing.status
    );
    const ok = await this.tournamentRepo.update(updated);
    if (!ok) return new TournamentDto();
    return this.toDto({ ...updated, gameName: existing.gameName, registeredTeams: existing.registeredTeams });
  }

  async delete(id: number): Promise<boolean> {
    return this.tournamentRepo.delete(id);
  }

  async updateStatus(id: number, status: string): Promise<boolean> {
    return this.tournamentRepo.updateStatus(id, status);
  }
}