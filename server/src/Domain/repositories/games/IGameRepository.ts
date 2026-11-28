import { Game } from "../../models/Game";

export interface IGameRepository {
  create(game: Game): Promise<Game>;
  findById(id: number): Promise<Game>;
  findAll(page: number, limit: number): Promise<{ games: Game[]; total: number }>;
  update(game: Game): Promise<boolean>;
  delete(id: number): Promise<boolean>;
}