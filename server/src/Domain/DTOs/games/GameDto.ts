export class GameDto {
  public constructor(
    public id: number = 0,
    public name: string = "",
    public logo: string | null = null,
    public genre: string | null = null,
    public maxPlayersPerTeam: number = 5,
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}
}