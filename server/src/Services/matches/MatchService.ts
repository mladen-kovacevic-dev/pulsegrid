import { CreateMatchDto } from "../../Domain/DTOs/matches/CreateMatchDto";
import { MatchDto } from "../../Domain/DTOs/matches/MatchDto";
import { Match } from "../../Domain/models/Match";
import { IMatchRepository } from "../../Domain/repositories/matches/IMatchRepository";
import { IMatchService } from "../../Domain/services/matches/IMatchService";

export class MatchService implements IMatchService {
  public constructor(private readonly matchRepo: IMatchRepository) {}

  private toDto(match: Match): MatchDto {
    return new MatchDto(
      match.id,
      match.tournamentId,
      match.team1Id,
      match.team2Id,
      match.round,
      match.score,
      match.status,
      match.winnerId,
      match.scheduledAt,
      match.createdAt,
      match.updatedAt,
    );
  }

  async create(dto: CreateMatchDto): Promise<MatchDto> {
    const created = await this.matchRepo.create(
      new Match(0, dto.tournamentId, dto.team1Id, dto.team2Id, dto.round, null, "scheduled", null, dto.scheduledAt),
    );
    if (created.id === 0) return new MatchDto();
    return this.toDto(created);
  }

  async getByTournamentId(tournamentId: number): Promise<MatchDto[]> {
    const matches = await this.matchRepo.findByTournamentId(tournamentId);
    return matches.map((match) => this.toDto(match));
  }
  async getById(id: number): Promise<MatchDto> {
    const match = await this.matchRepo.findById(id);
    if (match.id === 0) return new MatchDto();
    return this.toDto(match);
  }
  async updateResult(id: number, score: string, winnerId: number): Promise<boolean> {
    return this.matchRepo.updateResult(id, score, winnerId);
  }
  async getByUserId(userId: number): Promise<MatchDto[]> {
    const matches = await this.matchRepo.findByUserId(userId);
    return matches.map((match) => this.toDto(match));
  }
}
