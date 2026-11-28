import { AddTeamMemberDto } from "../../DTOs/team_members/AddTeamMemberDto";
import { TeamMemberDto } from "../../DTOs/team_members/TeamMemberDto";

export interface ITeamMemberService {
  add(dto: AddTeamMemberDto): Promise<TeamMemberDto>;
  getByTeamId(teamId: number): Promise<TeamMemberDto[]>;
}