export class UpdateTeamInvitationStatusDto {
  public constructor(
    public invitationId: number = 0,
    public invitedUser: number = 0,
    public status: string = "pending"
  ) {}
}