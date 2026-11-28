import { Request, Response, Router } from "express";
import { ITeamMemberService } from "../../Domain/services/team_members/ITeamMemberService";
import { AddTeamMemberDto } from "../../Domain/DTOs/team_members/AddTeamMemberDto";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class TeamMemberController {
  private readonly router = Router();

  public constructor(private readonly teamMemberService: ITeamMemberService) {
    this.router.get(
      "/teams/:teamId/members",
      this.getByTeamId.bind(this)
    );

    this.router.post(
      "/teams/:teamId/members",
      authenticate,
      authorize(UserRole.ADMIN, UserRole.USER),
      this.add.bind(this)
    );
  }

  private async getByTeamId(req: Request, res: Response): Promise<void> {
    const teamId = parseInt(req.params.teamId as string, 10);

    if (isNaN(teamId)) {
      res.status(400).json({ success: false, message: "Invalid teamId" });
      return;
    }

    const members = await this.teamMemberService.getByTeamId(teamId);
    res.status(200).json({ success: true, data: members });
  }

  private async add(req: Request, res: Response): Promise<void> {
    const teamId = parseInt(req.params.teamId as string, 10);
    const { userId, role } = req.body as {
      userId?: number;
      role?: string;
    };

    if (isNaN(teamId)) {
      res.status(400).json({ success: false, message: "Invalid teamId" });
      return;
    }

    const parsedUserId = parseInt(String(userId), 10);
    if (isNaN(parsedUserId) || parsedUserId < 1) {
      res.status(400).json({ success: false, message: "Valid userId is required" });
      return;
    }

    const created = await this.teamMemberService.add(
      new AddTeamMemberDto(
        teamId,
        parsedUserId,
        role?.trim() ? role.trim() : "member"
      )
    );

    if (created.teamId === 0 || created.userId === 0) {
    res.status(500).json({ success: false, message: "Failed to add team member" });
     return;}

    res.status(201).json({ success: true, data: created });
  }

  public getRouter(): Router {
    return this.router;
  }
}