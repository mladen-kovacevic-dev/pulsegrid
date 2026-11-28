import { Team } from "../../models/Team";

export interface ITeamRepository {
  create(team: Team): Promise<Team>;
  findById(id: number): Promise<Team>;
  findByTag(tag: string): Promise<Team>;
  findAll(page: number, limit: number): Promise<{ teams: Team[]; total: number }>;
  findByUserId(userId: number): Promise<Team[]>;
  delete(id: number): Promise<boolean>;
}
