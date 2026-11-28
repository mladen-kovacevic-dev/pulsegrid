import { Request, Response, Router } from "express";
import { CreateMatchDto } from "../../Domain/DTOs/matches/CreateMatchDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { IMatchService } from "../../Domain/services/matches/IMatchService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class MatchController {
  private readonly router = Router();

  public constructor(private readonly matchService: IMatchService) {
    this.router.get("/tournaments/:tournamentId/matches", this.getByTournamentId.bind(this));
    this.router.post("/matches", authenticate, authorize(UserRole.ADMIN), this.create.bind(this));
    this.router.patch("/matches/:id/result", authenticate, authorize(UserRole.ADMIN), this.updateResult.bind(this));
    this.router.get("/matches/me", authenticate, authorize(UserRole.USER, UserRole.ADMIN), this.getByUserId.bind(this));
    this.router.get("/matches/:id", this.getById.bind(this));
  }

  private async getByTournamentId(req: Request, res: Response): Promise<void> {
    const tournamentId = parseInt(req.params.tournamentId as string, 10);
    if (isNaN(tournamentId)) {
      res.status(400).json({ success: false, message: "Invalid tournament id" });
      return;
    }

    const matches = await this.matchService.getByTournamentId(tournamentId);
    res.status(200).json({ success: true, data: matches });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const { tournamentId, team1Id, team2Id, round, scheduledAt } = req.body as {
      tournamentId?: number;
      team1Id?: number;
      team2Id?: number;
      round?: number;
      scheduledAt?: string | null;
    };

    if (!tournamentId || !team1Id || !team2Id || team1Id === team2Id) {
      res.status(400).json({ success: false, message: "Valid tournament and two different teams are required" });
      return;
    }

    const created = await this.matchService.create(
      new CreateMatchDto(
        Number(tournamentId),
        Number(team1Id),
        Number(team2Id),
        round ? Number(round) : 1,
        scheduledAt ? new Date(scheduledAt) : null,
      ),
    );

    if (created.id === 0) {
      res.status(500).json({ success: false, message: "Failed to create match" });
      return;
    }

    res.status(201).json({ success: true, data: created });
  }

  private async updateResult(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }

    const { score, winnerId } = req.body as { score?: string; winnerId?: number };

    if (!score || !String(score).trim()) {
      res.status(400).json({ success: false, message: "Score is required (e.g. 2:1)" });
      return;
    }

    if (!winnerId || isNaN(Number(winnerId))) {
      res.status(400).json({ success: false, message: "Valid winnerId is required" });
      return;
    }

    const ok = await this.matchService.updateResult(id, String(score).trim(), Number(winnerId));
    if (!ok) {
      res.status(404).json({ success: false, message: "Match not found or update failed" });
      return;
    }

    res.status(200).json({ success: true, message: "Result updated" });
  }
  private async getById(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }
    const match = await this.matchService.getById(id);
    if (match.id === 0) {
      res.status(404).json({ success: false, message: "Match not found" });
      return;
    }
    res.status(200).json({ success: true, data: match });
  }
  private async getByUserId(req: Request, res: Response): Promise<void> {
    const matches = await this.matchService.getByUserId(req.user!.id);
    res.status(200).json({ success: true, data: matches });
  }
  public getRouter(): Router {
    return this.router;
  }
}
