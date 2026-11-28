import { Request, Response, Router } from "express";
import { ITeamService } from "../../Domain/services/teams/ITeamService";
import { CreateTeamDto } from "../../Domain/DTOs/teams/CreateTeamDto";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";

export class TeamController {
  private readonly router = Router();

  public constructor(private readonly teamService: ITeamService) {
    this.router.get("/teams", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.getAll.bind(this));
    this.router.get("/teams/:id", this.getById.bind(this));
    this.router.post("/teams", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.create.bind(this));
    this.router.delete("/teams/:id", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.delete.bind(this));
    this.router.post("/teams/:id/leave", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.leave.bind(this));
    this.router.patch("/teams/:id/transfer-captaincy", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.transferCaptaincy.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(String(req.query.page ?? "1"), 10);
    const limit = parseInt(String(req.query.limit ?? "20"), 10);

    if (req.user?.role === UserRole.USER) {
      const teams = await this.teamService.getByUserId(req.user.id);
      res.status(200).json({ success: true, data: { items: teams, total: teams.length, page: 1, limit: teams.length } });
      return;
    }

    const result = await this.teamService.getAll(page, limit);
    res.status(200).json({ success: true, data: result });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }

    const team = await this.teamService.getById(id);
    if (team.id === 0) {
      res.status(404).json({ success: false, message: "Team not found" });
      return;
    }

    res.status(200).json({ success: true, data: team });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const { name, tag, logo, description } = req.body as {
      name?: string;
      tag?: string;
      logo?: string | null;
      description?: string | null;
    };

    if (!name || !String(name).trim()) {
      res.status(400).json({ success: false, message: "Name is required" });
      return;
    }

    if (!tag || !String(tag).trim()) {
      res.status(400).json({ success: false, message: "Tag is required" });
      return;
    }

    const created = await this.teamService.create(
      new CreateTeamDto(
        String(name).trim(),
        String(tag).trim(),
        logo ?? null,
        description ?? null,
        req.user!.id
      )
    );

    if (created.id === 0) {
      res.status(409).json({ success: false, message: "Team tag is already taken" });
      return;
    }

    res.status(201).json({ success: true, data: created });
  }
  private async delete(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const ok = await this.teamService.delete(id);
    res.status(ok ? 200 : 404).json({
      success: ok,
      message: ok ? "Tim je obrisan" : "Tim nije pronadjen",
    });
  }

  private async leave(req: Request, res: Response): Promise<void> {
    const teamId = parseInt(req.params.id as string, 10);
    if (isNaN(teamId)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const result = await this.teamService.leaveTeam(teamId, req.user!.id);
    res.status(result.success ? 200 : 400).json(result);
  }

  private async transferCaptaincy(req: Request, res: Response): Promise<void> {
    const teamId = parseInt(req.params.id as string, 10);
    if (isNaN(teamId)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const { toUserId } = req.body as { toUserId?: number };
    if (!toUserId) { res.status(400).json({ success: false, message: "toUserId is required" }); return; }

    const result = await this.teamService.transferCaptaincy(teamId, req.user!.id, Number(toUserId));
    res.status(result.success ? 200 : 400).json(result);
  }
  public getRouter(): Router {
    return this.router;
  }
}
