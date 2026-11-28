import { Request, Response, Router } from "express";
import { ITeamInvitationService } from "../../Domain/services/team_invitations/ITeamInvitationService";
import { CreateTeamInvitationDto } from "../../Domain/DTOs/team_invitations/CreateTeamInvitationDto";
import { UpdateTeamInvitationStatusDto } from "../../Domain/DTOs/team_invitations/UpdateTeamInvitationStatusDto";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class TeamInvitationController {
  private readonly router = Router();

  public constructor(private readonly teamInvitationService: ITeamInvitationService) {
    this.router.get(
      "/team-invitations/me",
      authenticate,
      authorize(UserRole.ADMIN, UserRole.USER),
      this.getMine.bind(this)
    );

    this.router.post(
      "/teams/:teamId/invitations",
      authenticate,
      authorize(UserRole.ADMIN, UserRole.USER),
      this.create.bind(this)
    );

    this.router.patch(
      "/team-invitations/:invitationId/status",
      authenticate,
      authorize(UserRole.ADMIN, UserRole.USER),
      this.updateStatus.bind(this)
    );
  }

  private async getMine(req: Request, res: Response): Promise<void> {
    const invitations = await this.teamInvitationService.getByInvitedUser(req.user!.id);
    res.status(200).json({ success: true, data: invitations });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const teamId = parseInt(req.params.teamId as string, 10);
    const { invitedUser } = req.body as { invitedUser?: number; };

    if (isNaN(teamId) || teamId < 1) {
      res.status(400).json({ success: false, message: "Invalid teamId" });
      return;
    }

    const parsedInvitedUser = parseInt(String(invitedUser), 10);
    if (isNaN(parsedInvitedUser) || parsedInvitedUser < 1) {
      res.status(400).json({ success: false, message: "Valid invitedUser is required" });
      return;
    }

    const created = await this.teamInvitationService.create(
      new CreateTeamInvitationDto(
        teamId,
        req.user!.id,
        parsedInvitedUser,
        "pending",
        req.user!.role === "admin"
      )
    );

    if (created.id === 0) {
      res.status(409).json({ success: false, message: "Invitation already sent to this user." });
      return;
    }

    res.status(201).json({ success: true, data: created });
  }

  private async updateStatus(req: Request, res: Response): Promise<void> {
    const invitationId = parseInt(req.params.invitationId as string, 10);
    const { status } = req.body as {
      status?: string;
    };

    if (isNaN(invitationId) || invitationId < 1) {
      res.status(400).json({ success: false, message: "Invalid invitationId" });
      return;
    }

    const normalizedStatus = String(status ?? "").trim().toLowerCase();

    if (normalizedStatus !== "accepted" && normalizedStatus !== "declined") {
      res.status(400).json({ success: false, message: "Status must be accepted or declined" });
      return;
    }

    const updated = await this.teamInvitationService.updateStatus(
      new UpdateTeamInvitationStatusDto(
        invitationId,
        req.user!.id,
        normalizedStatus
      )
    );

    if (updated.id === 0) {
      res.status(500).json({ success: false, message: "Failed to update team invitation status" });
      return;
    }

    res.status(200).json({ success: true, data: updated });
  }

  public getRouter(): Router {
    return this.router;
  }
}