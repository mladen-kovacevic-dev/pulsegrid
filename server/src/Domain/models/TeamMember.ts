export class TeamMember {
  public constructor(
    public teamId: number = 0,
    public userId: number = 0,
    public role: string = "member",
    public joinedAt: Date = new Date()
  ) {}
}