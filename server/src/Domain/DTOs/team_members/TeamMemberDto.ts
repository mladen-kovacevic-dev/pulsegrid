export class TeamMemberDto {
  public constructor(
    public id: number = 0,
    public teamId: number = 0,
    public userId: number = 0,
    public role: string = "member",
    public joinedAt: Date = new Date()
  ) {}
}