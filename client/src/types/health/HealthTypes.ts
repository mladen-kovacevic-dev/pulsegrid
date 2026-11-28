export interface NodeStatusDto {
  name: string;
  host: string;
  port: number;
  status: string;
  lastCheck: string | Date;
  successfulReads: number;
  failedReads: number;
  successfulWrites: number;
  failedWrites: number;
}

export interface HealthStatusDto {
  nodes: NodeStatusDto[];
  rrIndex: number;
}
export interface LbNodeDto {
  host: string;
  port: number;
  weight: number;
  status: string;
  activeConnections: number;
  lastCheck: string | Date;
}

export interface LbStatusDto {
  strategy: string;
  rrIndex: number;
  nodes: LbNodeDto[];
}