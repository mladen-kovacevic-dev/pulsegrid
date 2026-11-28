export class CreateTeamDto {
  public constructor(
    public name: string = "",
    public tag: string = "",
    public logo: string | null = null,
    public description: string | null = null,
    public createdBy: number = 0
  ) {}
}