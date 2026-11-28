import { Match } from "../../models/Match";

export interface IMatchRepository {
  create(match: Match): Promise<Match>;
  createMany(matches: Match[]): Promise<Match[]>;
  findById(id: number): Promise<Match>;
  findByTournamentId(tournamentId: number): Promise<Match[]>;
  findByUserId(userId: number): Promise<Match[]>;
  existsByTournamentId(tournamentId: number): Promise<boolean>;
  updateResult(id: number, score: string, winnerId: number): Promise<boolean>;
}