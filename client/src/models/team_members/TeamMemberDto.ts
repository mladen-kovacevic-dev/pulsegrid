export interface TeamMemberDto {
  id: number;
  teamId: number;
  userId: number;
  role: string;
  joinedAt: string | Date;
}