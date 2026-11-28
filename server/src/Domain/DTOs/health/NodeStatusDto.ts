import { NodeStatus } from "../../enums/NodeStatus";

export class NodeStatusDto {
  constructor(
    public readonly name: string,
    public readonly host: string,
    public readonly port: number,
    public readonly status: NodeStatus,
    public readonly lastCheck: Date,
    public readonly successfulReads: number,
    public readonly failedReads: number,
    public readonly successfulWrites: number,
    public readonly failedWrites: number,
  ) {}
}
