export interface MatchPlayerDto {
  userId: number;
  matchId: number;
  teamId: number;
  performanceNotes: string | null;
  username: string;
}
