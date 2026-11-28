import { TeamMember } from "../../models/TeamMember";

export interface ITeamMemberRepository {
  add(member: TeamMember): Promise<TeamMember>;
  findByTeamId(teamId: number): Promise<TeamMember[]>;
  findByUserId(userId: number): Promise<TeamMember[]>;
  isCaptain(teamId: number, userId: number): Promise<boolean>;
  countByTeamId(teamId: number): Promise<number>;
  removeMember(teamId: number, userId: number): Promise<boolean>;
  transferCaptaincy(teamId: number, fromUserId: number, toUserId: number): Promise<boolean>;
}
