import { GameDto } from "../../DTOs/games/GameDto";
import { CreateGameDto } from "../../DTOs/games/CreateGameDto";
import { PaginatedListDto } from "../../DTOs/games/PaginatedListDto";

export interface IGameService {
  getAll(page?: number, limit?: number): Promise<PaginatedListDto<GameDto>>;
  getById(id: number): Promise<GameDto>;
  create(dto: CreateGameDto): Promise<GameDto>;
  update(id: number, dto: CreateGameDto): Promise<GameDto>;
  delete(id: number): Promise<boolean>;
}