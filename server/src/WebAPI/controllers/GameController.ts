import { Request, Response, Router } from "express";
import { IGameService } from "../../Domain/services/games/IGameService";
import { CreateGameDto } from "../../Domain/DTOs/games/CreateGameDto";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";

export class GameController {
  private readonly router = Router();

  public constructor(
    private readonly gameService: IGameService,
    private readonly auditLogService?: IAuditLogService,
  ) {
    this.router.get("/games", this.getAll.bind(this));
    this.router.get("/games/:id", this.getById.bind(this));
    this.router.post("/games", authenticate, authorize(UserRole.ADMIN), this.create.bind(this));
    this.router.put("/games/:id", authenticate, authorize(UserRole.ADMIN), this.update.bind(this));
    this.router.delete("/games/:id", authenticate, authorize(UserRole.ADMIN), this.delete.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(String(req.query.page ?? "1"), 10);
    const limit = parseInt(String(req.query.limit ?? "20"), 10);

    const result = await this.gameService.getAll(page, limit);
    res.status(200).json({ success: true, data: result });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }

    const game = await this.gameService.getById(id);
    if (game.id === 0) {
      res.status(404).json({ success: false, message: "Game not found" });
      return;
    }

    res.status(200).json({ success: true, data: game });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const { name, logo, genre, maxPlayersPerTeam } = req.body as {
      name?: string;
      logo?: string | null;
      genre?: string | null;
      maxPlayersPerTeam?: number;
    };

    if (!name || !String(name).trim()) {
      res.status(400).json({ success: false, message: "Name is required" });
      return;
    }

    const players =
      maxPlayersPerTeam === undefined ? 5 : parseInt(String(maxPlayersPerTeam), 10);

    if (isNaN(players) || players < 1) {
      res.status(400).json({ success: false, message: "maxPlayersPerTeam must be at least 1" });
      return;
    }

    const created = await this.gameService.create(
      new CreateGameDto(
        String(name).trim(),
        logo ?? null,
        genre ?? null,
        players
      )
    );

    if (created.id === 0) {
      res.status(500).json({ success: false, message: "Failed to create game" });
      return;
    }

    res.status(201).json({ success: true, data: created });
    await this.auditLogService?.log({
      userId: (req as { user?: { id: number } }).user?.id,
      action: "create_game",
      entity: "games",
      entityId: created.id,
      ipAddress: req.ip,
    });
  }
  private async update(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const { name, logo, genre, maxPlayersPerTeam } = req.body as {
      name?: string; logo?: string | null; genre?: string | null; maxPlayersPerTeam?: number;
    };

    if (!name || !String(name).trim()) {
      res.status(400).json({ success: false, message: "Name is required" });
      return;
    }

    const players = maxPlayersPerTeam === undefined ? 5 : parseInt(String(maxPlayersPerTeam), 10);
    if (isNaN(players) || players < 1) {
      res.status(400).json({ success: false, message: "maxPlayersPerTeam must be at least 1" });
      return;
    }

    const updated = await this.gameService.update(id, new CreateGameDto(String(name).trim(), logo ?? null, genre ?? null, players));
    if (updated.id === 0) { res.status(404).json({ success: false, message: "Game not found" }); return; }

    res.status(200).json({ success: true, data: updated });
    await this.auditLogService?.log({
      userId: (req as { user?: { id: number } }).user?.id,
      action: "update_game",
      entity: "games",
      entityId: id,
      ipAddress: req.ip,
    });
  }

  private async delete(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const ok = await this.gameService.delete(id);
    res.status(ok ? 200 : 404).json({
      success: ok,
      message: ok ? "Game deleted" : "Game not found or has active tournaments",
    });
    if (ok) await this.auditLogService?.log({
      userId: (req as { user?: { id: number } }).user?.id,
      action: "delete_game",
      entity: "games",
      entityId: id,
      ipAddress: req.ip,
    });
  }
  public getRouter(): Router {
    return this.router;
  }
}
