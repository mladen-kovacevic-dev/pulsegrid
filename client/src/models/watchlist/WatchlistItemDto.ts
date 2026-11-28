export interface WatchlistItemDto {
  userId: number;
  tournamentId: number;
  addedAt: string | Date;
  tournamentName: string;
  format: string;
  status: string;
  startDate: string | Date;
}
