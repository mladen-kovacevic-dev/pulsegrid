export class CreateMatchDto {
  public constructor(
    public tournamentId: number,
    public team1Id: number,
    public team2Id: number,
    public round: number = 1,
    public scheduledAt: Date | null = null,
  ) {}
}
