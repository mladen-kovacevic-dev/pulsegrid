export class AddMatchPlayerDto {
  public constructor(
    public matchId: number,
    public userId: number,
    public teamId: number,
    public performanceNotes: string | null = null,
  ) {}
}
