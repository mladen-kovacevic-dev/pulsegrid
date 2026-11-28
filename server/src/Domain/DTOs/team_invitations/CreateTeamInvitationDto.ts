export class CreateTeamInvitationDto {
  constructor(
    public readonly teamId: number,
    public readonly invitedBy: number,
    public readonly invitedUser: number,
    public readonly status: string,
    public readonly isAdmin: boolean = false,
  ) {}
}