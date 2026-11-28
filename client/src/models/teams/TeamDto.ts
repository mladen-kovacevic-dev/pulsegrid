export interface TeamDto {
  id: number;
  name: string;
  tag: string;
  logo: string | null;
  description: string | null;
  createdBy: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}