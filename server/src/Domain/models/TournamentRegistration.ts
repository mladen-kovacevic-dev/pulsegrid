export class TournamentRegistration {
  public constructor(
    public teamId: number = 0,
    public tournamentId: number = 0,
    public registeredAt: Date = new Date(),
    public status: "pending" | "confirmed" | "disqualified" = "pending",
    public seed: number | null = null
  ) {}
}