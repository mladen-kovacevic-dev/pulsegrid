export class MatchDto {
  public constructor(
    public id: number = 0,
    public tournamentId: number = 0,
    public team1Id: number = 0,
    public team2Id: number = 0,
    public round: number = 1,
    public score: string | null = null,
    public status: string = "scheduled",
    public winnerId: number | null = null,
    public scheduledAt: Date | null = null,
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
  ) {}
}
