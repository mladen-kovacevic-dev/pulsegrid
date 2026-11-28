import { ITeamInvitationService } from "../../Domain/services/team_invitations/ITeamInvitationService";
import { ITeamInvitationRepository } from "../../Domain/repositories/team_invitations/ITeamInvitationRepository";
import { ITeamMemberRepository } from "../../Domain/repositories/team_members/ITeamMemberRepository";
import { CreateTeamInvitationDto } from "../../Domain/DTOs/team_invitations/CreateTeamInvitationDto";
import { TeamInvitationDto } from "../../Domain/DTOs/team_invitations/TeamInvitationDto";
import { UpdateTeamInvitationStatusDto } from "../../Domain/DTOs/team_invitations/UpdateTeamInvitationStatusDto";
import { TeamInvitation } from "../../Domain/models/TeamInvitation";
import { TeamMember } from "../../Domain/models/TeamMember";

export class TeamInvitationService implements ITeamInvitationService {
  public constructor(
    private readonly teamInvitationRepo: ITeamInvitationRepository,
    private readonly teamMemberRepo: ITeamMemberRepository
  ) { }

  private toDto(invitation: TeamInvitation): TeamInvitationDto {
    return new TeamInvitationDto(
      invitation.id,
      invitation.teamId,
      invitation.invitedBy,
      invitation.invitedUser,
      invitation.status,
      invitation.createdAt,
      invitation.updatedAt
    );
  }

  async create(dto: CreateTeamInvitationDto): Promise<TeamInvitationDto> {
    if (!dto.isAdmin) {
      const isCaptain = await this.teamMemberRepo.isCaptain(dto.teamId, dto.invitedBy);
      if (!isCaptain) return new TeamInvitationDto();
    }

    const invitation = new TeamInvitation(
      0,
      dto.teamId,
      dto.invitedBy,
      dto.invitedUser,
      dto.status
    );

    const created = await this.teamInvitationRepo.create(invitation);
    if (created.id === 0) return new TeamInvitationDto();

    return this.toDto(created);
  }
  async getByInvitedUser(invitedUser: number): Promise<TeamInvitationDto[]> {
    const invitations = await this.teamInvitationRepo.findByInvitedUser(invitedUser);
    return invitations.map((i: TeamInvitation) => this.toDto(i));
  }

  async updateStatus(dto: UpdateTeamInvitationStatusDto): Promise<TeamInvitationDto> {
    const updated = await this.teamInvitationRepo.updateStatus(
      dto.invitationId,
      dto.invitedUser,
      dto.status
    );

    if (updated.id === 0) return new TeamInvitationDto();

    if (updated.status === "accepted") {
      await this.teamMemberRepo.add(
        new TeamMember(
          updated.teamId,
          updated.invitedUser,
          "member"
        )
      );
    }

    return this.toDto(updated);
  }
}
