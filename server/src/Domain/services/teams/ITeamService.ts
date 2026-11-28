import { TeamDto } from "../../DTOs/teams/TeamDto";
import { CreateTeamDto } from "../../DTOs/teams/CreateTeamDto";
import { PaginatedListDto } from "../../DTOs/teams/PaginatedListDto";

export interface ITeamService {
  getAll(page?: number, limit?: number): Promise<PaginatedListDto<TeamDto>>;
  getByUserId(userId: number): Promise<TeamDto[]>;
  getById(id: number): Promise<TeamDto>;
  create(dto: CreateTeamDto): Promise<TeamDto>;
  delete(id: number): Promise<boolean>;
  leaveTeam(teamId: number, userId: number): Promise<{ success: boolean; message: string }>;
  transferCaptaincy(teamId: number, fromUserId: number, toUserId: number): Promise<{ success: boolean; message: string }>;
}
