import type { TeamInvitationDto } from "../../models/team_invitations/TeamInvitationDto";

export type ApiResponse<T> = { success: boolean; message: string; data?: T };

export interface ITeamInvitationAPIService {
  getMine(): Promise<ApiResponse<TeamInvitationDto[]>>;
  create(teamId: number, payload: {
    invitedUser: number;
  }): Promise<ApiResponse<TeamInvitationDto>>;
  updateStatus(invitationId: number, payload: {
    status: "accepted" | "declined";
  }): Promise<ApiResponse<TeamInvitationDto>>;
}