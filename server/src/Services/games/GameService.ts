import { IGameService } from "../../Domain/services/games/IGameService";
import { IGameRepository } from "../../Domain/repositories/games/IGameRepository";
import { GameDto } from "../../Domain/DTOs/games/GameDto";
import { CreateGameDto } from "../../Domain/DTOs/games/CreateGameDto";
import { PaginatedListDto } from "../../Domain/DTOs/games/PaginatedListDto";
import { Game } from "../../Domain/models/Game";

export class GameService implements IGameService {
  public constructor(private readonly gameRepo: IGameRepository) { }

  private toDto(game: Game): GameDto {
    return new GameDto(
      game.id,
      game.name,
      game.logo,
      game.genre,
      game.maxPlayersPerTeam,
      game.createdAt,
      game.updatedAt
    );
  }

  async getAll(page = 1, limit = 20): Promise<PaginatedListDto<GameDto>> {
    const { games, total } = await this.gameRepo.findAll(page, limit);
    return new PaginatedListDto(games.map((g) => this.toDto(g)), total, page, limit);
  }

  async getById(id: number): Promise<GameDto> {
    const game = await this.gameRepo.findById(id);
    if (game.id === 0) return new GameDto();
    return this.toDto(game);
  }

  async create(dto: CreateGameDto): Promise<GameDto> {
    const game = new Game(
      0,
      dto.name,
      dto.logo,
      dto.genre,
      dto.maxPlayersPerTeam
    );

    const created = await this.gameRepo.create(game);
    if (created.id === 0) return new GameDto();

    return this.toDto(created);
  }
  async update(id: number, dto: CreateGameDto): Promise<GameDto> {
    const existing = await this.gameRepo.findById(id);
    if (existing.id === 0) return new GameDto();
    const updated = new Game(id, dto.name, dto.logo, dto.genre, dto.maxPlayersPerTeam);
    const ok = await this.gameRepo.update(updated);
    if (!ok) return new GameDto();
    return new GameDto(id, dto.name, dto.logo, dto.genre, dto.maxPlayersPerTeam);
  }

  async delete(id: number): Promise<boolean> {
    return this.gameRepo.delete(id);
  }
}