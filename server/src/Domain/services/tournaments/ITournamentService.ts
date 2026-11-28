import { TournamentDto } from "../../DTOs/tournaments/TournamentDto";
import { CreateTournamentDto } from "../../DTOs/tournaments/CreateTournamentDto";
import { PaginatedListDto } from "../../DTOs/games/PaginatedListDto";
import { MatchDto } from "../../DTOs/matches/MatchDto";

export interface ITournamentService {
  getAll(page?: number, limit?: number): Promise<PaginatedListDto<TournamentDto>>;
  getById(id: number): Promise<TournamentDto>;
  create(dto: CreateTournamentDto): Promise<TournamentDto>;
  generateBracket(id: number): Promise<{ success: boolean; message: string; matches: MatchDto[] }>;
  update(id: number, dto: CreateTournamentDto): Promise<TournamentDto>;
  delete(id: number): Promise<boolean>;
  updateStatus(id: number, status: string): Promise<boolean>;
}
