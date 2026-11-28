import { Tournament } from "../../models/Tournament";

export interface ITournamentRepository {
  create(tournament: Tournament): Promise<Tournament>;
  findById(id: number): Promise<Tournament>;
  findAll(page: number, limit: number): Promise<{ tournaments: Tournament[]; total: number }>;
  update(tournament: Tournament): Promise<boolean>;
  delete(id: number): Promise<boolean>;
  updateStatus(id: number, status: string): Promise<boolean>;
}