export interface TeamInvitationDto {
  id: number;
  teamId: number;
  invitedBy: number;
  invitedUser: number;
  status: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}