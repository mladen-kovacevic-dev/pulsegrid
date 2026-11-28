import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { ITeamRepository } from "../../Domain/repositories/teams/ITeamRepository";
import { TeamDto } from "../../Domain/DTOs/teams/TeamDto";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { PaginatedListDto } from "../../Domain/DTOs/teams/PaginatedListDto";
import { Team } from "../../Domain/models/Team";
import { ITeamMemberRepository } from "../../Domain/repositories/team_members/ITeamMemberRepository";
import { TeamMember } from "../../Domain/models/TeamMember";

export class TeamService implements ITeamService {
  public constructor(
    private readonly teamRepo: ITeamRepository,
    private readonly teamMemberRepo?: ITeamMemberRepository,
  ) { }

  private toDto(team: Team): TeamDto {
    return new TeamDto(
      team.id,
      team.name,
      team.tag,
      team.logo,
      team.description,
      team.createdBy,
      team.createdAt,
      team.updatedAt
    );
  }

  async getAll(page = 1, limit = 20): Promise<PaginatedListDto<TeamDto>> {
    const { teams, total } = await this.teamRepo.findAll(page, limit);
    return new PaginatedListDto(teams.map((t: Team) => this.toDto(t)), total, page, limit);
  }

  async getByUserId(userId: number): Promise<TeamDto[]> {
    const teams = await this.teamRepo.findByUserId(userId);
    return teams.map((team) => this.toDto(team));
  }

  async getById(id: number): Promise<TeamDto> {
    const team = await this.teamRepo.findById(id);
    if (team.id === 0) return new TeamDto();
    return this.toDto(team);
  }

  async create(dto: CreateTeamDto): Promise<TeamDto> {
    const existing = await this.teamRepo.findByTag(dto.tag);
    if (existing.id !== 0) return new TeamDto();

    const team = new Team(
      0,
      dto.name,
      dto.tag,
      dto.logo,
      dto.description,
      dto.createdBy
    );

    const created = await this.teamRepo.create(team);
    if (created.id === 0) return new TeamDto();

    await this.teamMemberRepo?.add(new TeamMember(created.id, dto.createdBy, "captain"));

    return this.toDto(created);
  }
  async delete(id: number): Promise<boolean> {
    return this.teamRepo.delete(id);
  }

  async leaveTeam(teamId: number, userId: number): Promise<{ success: boolean; message: string }> {
    if (!this.teamMemberRepo) return { success: false, message: "Service not available" };

    const isCaptain = await this.teamMemberRepo.isCaptain(teamId, userId);
    if (isCaptain) {
      return { success: false, message: "Kapiten ne moze napustiti tim bez prenosa kapitenstva" };
    }

    const ok = await this.teamMemberRepo.removeMember(teamId, userId);
    return ok
      ? { success: true, message: "Uspesno si napustio tim" }
      : { success: false, message: "Nisi clan ovog tima" };
  }

  async transferCaptaincy(teamId: number, fromUserId: number, toUserId: number): Promise<{ success: boolean; message: string }> {
    if (!this.teamMemberRepo) return { success: false, message: "Service not available" };

    const isCaptain = await this.teamMemberRepo.isCaptain(teamId, fromUserId);
    if (!isCaptain) {
      return { success: false, message: "Samo kapiten moze preneti kapitenstvo" };
    }

    const members = await this.teamMemberRepo.findByTeamId(teamId);
    const targetIsMember = members.some((m) => m.userId === toUserId);
    if (!targetIsMember) {
      return { success: false, message: "Korisnik mora biti clan tima da bi dobio kapitenstvo" };
    }

    const ok = await this.teamMemberRepo.transferCaptaincy(teamId, fromUserId, toUserId);
    return ok
      ? { success: true, message: "Kapitenstvo je preneseno" }
      : { success: false, message: "Neuspesno prenosenje kapitenstva" };
  }
}
