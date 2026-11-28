export class WatchlistItemDto {
  public constructor(
    public userId: number = 0,
    public tournamentId: number = 0,
    public addedAt: Date = new Date(),
    public tournamentName: string = "",
    public format: string = "",
    public status: string = "",
    public startDate: Date = new Date(),
  ) {}
}
