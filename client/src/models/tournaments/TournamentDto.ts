export interface TournamentDto {
  id: number;
  gameId: number;
  name: string;
  format: string;
  maxTeams: number;
  registrationDeadline: string | Date;
  startDate: string | Date;
  prizePool: number;
  status: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  gameName?: string;
  registeredTeams?: number;
}
