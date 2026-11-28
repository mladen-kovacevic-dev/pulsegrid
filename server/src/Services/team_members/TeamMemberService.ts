import { ITeamMemberService } from "../../Domain/services/team_members/ITeamMemberService";
import { ITeamMemberRepository } from "../../Domain/repositories/team_members/ITeamMemberRepository";
import { AddTeamMemberDto } from "../../Domain/DTOs/team_members/AddTeamMemberDto";
import { TeamMemberDto } from "../../Domain/DTOs/team_members/TeamMemberDto";
import { TeamMember } from "../../Domain/models/TeamMember";

export class TeamMemberService implements ITeamMemberService {
  public constructor(private readonly teamMemberRepo: ITeamMemberRepository) {}

  private toDto(member: TeamMember): TeamMemberDto {
    return new TeamMemberDto(
      0,
      member.teamId,
      member.userId,
      member.role,
      member.joinedAt
    );
  }

  async add(dto: AddTeamMemberDto): Promise<TeamMemberDto> {
    const member = new TeamMember(
      dto.teamId,
      dto.userId,
      dto.role
    );

    const created = await this.teamMemberRepo.add(member);

    if (created.teamId === 0 || created.userId === 0) {
      return new TeamMemberDto();
    }

    return this.toDto(created);
  }

  async getByTeamId(teamId: number): Promise<TeamMemberDto[]> {
    const members = await this.teamMemberRepo.findByTeamId(teamId);
    return members.map((m: TeamMember) => this.toDto(m));
  }
}