import { CreateMatchDto } from "../../DTOs/matches/CreateMatchDto";
import { MatchDto } from "../../DTOs/matches/MatchDto";

export interface IMatchService {
  create(dto: CreateMatchDto): Promise<MatchDto>;
  getById(id: number): Promise<MatchDto>;
  getByTournamentId(tournamentId: number): Promise<MatchDto[]>;
  getByUserId(userId: number): Promise<MatchDto[]>;
  updateResult(id: number, score: string, winnerId: number): Promise<boolean>;
}