export class TeamInvitationDto {
  public constructor(
    public id: number = 0,
    public teamId: number = 0,
    public invitedBy: number = 0,
    public invitedUser: number = 0,
    public status: string = "pending",
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}
}