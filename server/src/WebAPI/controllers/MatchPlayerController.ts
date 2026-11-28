import { Request, Response, Router } from "express";
import { AddMatchPlayerDto } from "../../Domain/DTOs/match_players/AddMatchPlayerDto";
import { UserRole } from "../../Domain/enums/UserRole";
import { IMatchPlayerService } from "../../Domain/services/match_players/IMatchPlayerService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class MatchPlayerController {
  private readonly router = Router();

  public constructor(private readonly matchPlayerService: IMatchPlayerService) {
    this.router.get("/matches/:matchId/players", this.getByMatchId.bind(this));
    this.router.post("/matches/:matchId/players", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.add.bind(this));
  }

  private async getByMatchId(req: Request, res: Response): Promise<void> {
    const matchId = parseInt(req.params.matchId as string, 10);
    if (isNaN(matchId)) {
      res.status(400).json({ success: false, message: "Invalid match id" });
      return;
    }

    const players = await this.matchPlayerService.getByMatchId(matchId);
    res.status(200).json({ success: true, data: players });
  }

  private async add(req: Request, res: Response): Promise<void> {
    const matchId = parseInt(req.params.matchId as string, 10);
    const { userId, teamId, performanceNotes } = req.body as {
      userId?: number;
      teamId?: number;
      performanceNotes?: string | null;
    };

    if (isNaN(matchId) || !userId || !teamId) {
      res.status(400).json({ success: false, message: "Valid matchId, userId and teamId are required" });
      return;
    }

    const result = await this.matchPlayerService.add(
      new AddMatchPlayerDto(matchId, Number(userId), Number(teamId), performanceNotes ?? null),
      req.user!.id,
    );

    if (!result.success) {
      res.status(400).json({ success: false, message: result.message });
      return;
    }

    res.status(201).json({ success: true, message: result.message, data: result.player });
  }

  public getRouter(): Router {
    return this.router;
  }
}
