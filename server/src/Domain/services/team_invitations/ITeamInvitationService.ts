import { CreateTeamInvitationDto } from "../../DTOs/team_invitations/CreateTeamInvitationDto";
import { TeamInvitationDto } from "../../DTOs/team_invitations/TeamInvitationDto";
import { UpdateTeamInvitationStatusDto } from "../../DTOs/team_invitations/UpdateTeamInvitationStatusDto";

export interface ITeamInvitationService {
  create(dto: CreateTeamInvitationDto): Promise<TeamInvitationDto>;
  getByInvitedUser(invitedUser: number): Promise<TeamInvitationDto[]>;
  updateStatus(dto: UpdateTeamInvitationStatusDto): Promise<TeamInvitationDto>;
}