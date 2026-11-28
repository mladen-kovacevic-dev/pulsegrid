export class TeamDto {
  public constructor(
    public id: number = 0,
    public name: string = "",
    public tag: string = "",
    public logo: string | null = null,
    public description: string | null = null,
    public createdBy: number = 0,
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}
}