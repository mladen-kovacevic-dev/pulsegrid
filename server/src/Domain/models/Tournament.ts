export class Tournament {
  public constructor(
    public id: number = 0,
    public gameId: number = 0,
    public name: string = "",
    public format: "single_elimination" | "double_elimination" | "round_robin" = "single_elimination",
    public maxTeams: number = 8,
    public registrationDeadline: Date = new Date(),
    public startDate: Date = new Date(),
    public prizePool: number = 0,
    public status: "upcoming" | "registration_open" | "registration_closed" | "ongoing" | "completed" | "cancelled" = "upcoming",
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date(),
    public gameName: string = "",
    public registeredTeams: number = 0
  ) {}
}
