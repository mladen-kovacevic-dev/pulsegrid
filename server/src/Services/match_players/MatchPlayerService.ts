import { AddMatchPlayerDto } from "../../Domain/DTOs/match_players/AddMatchPlayerDto";
import { MatchPlayerDto } from "../../Domain/DTOs/match_players/MatchPlayerDto";
import { MatchPlayer } from "../../Domain/models/MatchPlayer";
import { IMatchPlayerRepository } from "../../Domain/repositories/match_players/IMatchPlayerRepository";
import { IMatchRepository } from "../../Domain/repositories/matches/IMatchRepository";
import { ITeamMemberRepository } from "../../Domain/repositories/team_members/ITeamMemberRepository";
import { IMatchPlayerService } from "../../Domain/services/match_players/IMatchPlayerService";

export class MatchPlayerService implements IMatchPlayerService {
  public constructor(
    private readonly matchPlayerRepo: IMatchPlayerRepository,
    private readonly matchRepo: IMatchRepository,
    private readonly teamMemberRepo: ITeamMemberRepository,
  ) {}

  async add(dto: AddMatchPlayerDto, captainUserId: number): Promise<{ success: boolean; message: string; player: MatchPlayerDto }> {
    const match = await this.matchRepo.findById(dto.matchId);
    if (match.id === 0) {
      return { success: false, message: "Match not found", player: new MatchPlayerDto() };
    }

    if (dto.teamId !== match.team1Id && dto.teamId !== match.team2Id) {
      return { success: false, message: "Team does not play this match", player: new MatchPlayerDto() };
    }

    const isCaptain = await this.teamMemberRepo.isCaptain(dto.teamId, captainUserId);
    if (!isCaptain) {
      return { success: false, message: "Only team captain can add match players", player: new MatchPlayerDto() };
    }

    // Check if player is already in this match for another team
    const existingPlayers = await this.matchPlayerRepo.findByMatchId(dto.matchId);
    const alreadyInMatch = existingPlayers.find((p) => p.userId === dto.userId);
    if (alreadyInMatch) {
      return { success: false, message: "This player is already assigned to the opposing team in this match.", player: new MatchPlayerDto() };
    }

    const members = await this.teamMemberRepo.findByTeamId(dto.teamId);
    if (!members.some((member) => member.userId === dto.userId)) {
      return { success: false, message: "Player is not a member of this team", player: new MatchPlayerDto() };
    }

    const created = await this.matchPlayerRepo.add(
      new MatchPlayer(dto.userId, dto.matchId, dto.teamId, dto.performanceNotes),
    );
    if (created.userId === 0) {
      return { success: false, message: "Failed to add match player", player: new MatchPlayerDto() };
    }

    return { success: true, message: "Match player added", player: this.toDto(created) };
  }

  async getByMatchId(matchId: number): Promise<MatchPlayerDto[]> {
    const players = await this.matchPlayerRepo.findByMatchId(matchId);
    return players.map((player) => this.toDto(player));
  }

  private toDto(player: MatchPlayer): MatchPlayerDto {
    return new MatchPlayerDto(
      player.userId,
      player.matchId,
      player.teamId,
      player.performanceNotes,
      player.username,
    );
  }
}