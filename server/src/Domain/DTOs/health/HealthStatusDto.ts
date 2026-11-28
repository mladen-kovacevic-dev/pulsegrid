import { NodeStatusDto } from "./NodeStatusDto";

export class HealthStatusDto {
  constructor(
    public readonly nodes: NodeStatusDto[],
    public readonly rrIndex: number,
  ) {}
}