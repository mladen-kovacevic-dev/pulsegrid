import { TeamInvitation } from "../../models/TeamInvitation";

export interface ITeamInvitationRepository {
  create(invitation: TeamInvitation): Promise<TeamInvitation>;
  findByInvitedUser(invitedUser: number): Promise<TeamInvitation[]>;
  updateStatus(invitationId: number, invitedUser: number, status: string): Promise<TeamInvitation>;
}