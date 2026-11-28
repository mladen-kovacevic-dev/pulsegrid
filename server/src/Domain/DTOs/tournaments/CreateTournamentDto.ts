export class CreateTournamentDto {
  public constructor(
    public gameId: number = 0,
    public name: string = "",
    public format: string = "single_elimination",
    public maxTeams: number = 8,
    public registrationDeadline: Date = new Date(),
    public startDate: Date = new Date(),
    public prizePool: number = 0
  ) {}
}