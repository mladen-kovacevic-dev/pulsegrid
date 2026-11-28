export class CreateGameDto {
  public constructor(
    public name: string = "",
    public logo: string | null = null,
    public genre: string | null = null,
    public maxPlayersPerTeam: number = 5
  ) {}
}
