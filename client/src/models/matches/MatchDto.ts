export interface MatchDto {
  id: number;
  tournamentId: number;
  team1Id: number;
  team2Id: number;
  round: number;
  score: string | null;
  status: string;
  winnerId: number | null;
  scheduledAt: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}
