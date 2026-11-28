export class MatchPlayerDto {
  public constructor(
    public userId: number = 0,
    public matchId: number = 0,
    public teamId: number = 0,
    public performanceNotes: string | null = null,
    public username: string = "",
  ) {}
}
