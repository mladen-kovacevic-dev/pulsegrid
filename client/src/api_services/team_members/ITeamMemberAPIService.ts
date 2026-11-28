import type { TeamMemberDto } from "../../models/team_members/TeamMemberDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITeamMemberAPIService {
  getByTeamId(teamId: number): Promise<ApiResponse<TeamMemberDto[]>>;
  add(teamId: number, payload: {
    userId: number;
    role?: string;
  }): Promise<ApiResponse<TeamMemberDto>>;
}