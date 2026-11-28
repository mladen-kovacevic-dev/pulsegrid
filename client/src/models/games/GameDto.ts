export interface GameDto {
  id: number;
  name: string;
  logo: string | null;
  genre: string | null;
  maxPlayersPerTeam: number;
  createdAt: string | Date;
  updatedAt: string | Date;
}