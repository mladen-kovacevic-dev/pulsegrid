import { Request, Response, Router } from "express";
import { ITournamentService } from "../../Domain/services/tournaments/ITournamentService";
import { CreateTournamentDto } from "../../Domain/DTOs/tournaments/CreateTournamentDto";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";

const isPowerOfTwo = (n: number): boolean => n > 0 && (n & (n - 1)) === 0;

export class TournamentController {
  private readonly router = Router();

  public constructor(private readonly tournamentService: ITournamentService, private readonly auditLogService?: IAuditLogService) {
    this.router.get("/tournaments", this.getAll.bind(this));
    this.router.get("/tournaments/:id", this.getById.bind(this));
    this.router.post("/tournaments", authenticate, authorize(UserRole.ADMIN), this.create.bind(this));
    this.router.post("/tournaments/:id/generate-bracket", authenticate, authorize(UserRole.ADMIN), this.generateBracket.bind(this));
    this.router.put("/tournaments/:id", authenticate, authorize(UserRole.ADMIN), this.update.bind(this));
    this.router.delete("/tournaments/:id", authenticate, authorize(UserRole.ADMIN), this.delete.bind(this));
    this.router.patch("/tournaments/:id/status", authenticate, authorize(UserRole.ADMIN), this.updateStatus.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(String(req.query.page ?? "1"), 10);
    const limit = parseInt(String(req.query.limit ?? "20"), 10);
    const result = await this.tournamentService.getAll(page, limit);
    res.status(200).json({ success: true, data: result });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const tournament = await this.tournamentService.getById(id);
    if (tournament.id === 0) { res.status(404).json({ success: false, message: "Tournament not found" }); return; }
    res.status(200).json({ success: true, data: tournament });
  }

  private async create(req: Request, res: Response): Promise<void> {
    const { gameId, name, format, maxTeams, registrationDeadline, startDate, prizePool } = req.body as {
      gameId?: number; name?: string; format?: string; maxTeams?: number;
      registrationDeadline?: string; startDate?: string; prizePool?: number;
    };

    if (!name || !String(name).trim()) { res.status(400).json({ success: false, message: "Name is required" }); return; }
    if (!gameId || isNaN(Number(gameId))) { res.status(400).json({ success: false, message: "Valid gameId is required" }); return; }

    const validFormats = ["single_elimination", "double_elimination", "round_robin"];
    if (!format || !validFormats.includes(format)) { res.status(400).json({ success: false, message: "Valid format is required" }); return; }

    const parsedMaxTeams = maxTeams ? Number(maxTeams) : 8;
    if (isNaN(parsedMaxTeams) || parsedMaxTeams < 4 || parsedMaxTeams > 256) {
      res.status(400).json({ success: false, message: "Max teams must be between 4 and 256." }); return;
    }
    if ((format === "single_elimination" || format === "double_elimination") && !isPowerOfTwo(parsedMaxTeams)) {
      res.status(400).json({ success: false, message: "For elimination formats, max teams must be a power of 2 (4, 8, 16, 32...)." }); return;
    }

    if (!registrationDeadline || !startDate) { res.status(400).json({ success: false, message: "registrationDeadline and startDate are required" }); return; }

    const deadline = new Date(registrationDeadline);
    const start = new Date(startDate);
    const now = new Date();

    if (deadline <= now) { res.status(400).json({ success: false, message: "Registration deadline must be in the future." }); return; }
    if (deadline >= start) { res.status(400).json({ success: false, message: "Registration deadline must be before the start date." }); return; }

    try {
      const created = await this.tournamentService.create(
        new CreateTournamentDto(Number(gameId), String(name).trim(), format, parsedMaxTeams, deadline, start, prizePool ? Number(prizePool) : 0)
      );
      if (created.id === 0) { res.status(500).json({ success: false, message: "Failed to create tournament" }); return; }
      res.status(201).json({ success: true, data: created });
      await this.auditLogService?.log({ userId: req.user?.id, action: "create_tournament", entity: "tournaments", entityId: created.id, ipAddress: req.ip });
    } catch {
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }

  private async generateBracket(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const result = await this.tournamentService.generateBracket(id);
    if (!result.success) {
      const status = result.message === "Tournament not found" ? 404 : 400;
      res.status(status).json({ success: false, message: result.message, data: result.matches });
      return;
    }
    res.status(201).json({ success: true, message: result.message, data: result.matches });
    await this.auditLogService?.log({ userId: req.user?.id, action: "generate_bracket", entity: "tournaments", entityId: id, ipAddress: req.ip });
  }

  private async update(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }

    const { gameId, name, format, maxTeams, registrationDeadline, startDate, prizePool } = req.body as {
      gameId?: number; name?: string; format?: string; maxTeams?: number;
      registrationDeadline?: string; startDate?: string; prizePool?: number;
    };

    if (!name || !String(name).trim()) { res.status(400).json({ success: false, message: "Name is required" }); return; }
    if (!gameId || isNaN(Number(gameId))) { res.status(400).json({ success: false, message: "Valid gameId is required" }); return; }

    const validFormats = ["single_elimination", "double_elimination", "round_robin"];
    if (!format || !validFormats.includes(format)) { res.status(400).json({ success: false, message: "Valid format is required" }); return; }

    const parsedMaxTeams = maxTeams ? Number(maxTeams) : 8;
    if (isNaN(parsedMaxTeams) || parsedMaxTeams < 4 || parsedMaxTeams > 256) {
      res.status(400).json({ success: false, message: "Max teams must be between 4 and 256." }); return;
    }
    if ((format === "single_elimination" || format === "double_elimination") && !isPowerOfTwo(parsedMaxTeams)) {
      res.status(400).json({ success: false, message: "For elimination formats, max teams must be a power of 2 (4, 8, 16, 32...)." }); return;
    }

    if (!registrationDeadline || !startDate) { res.status(400).json({ success: false, message: "Dates are required" }); return; }

    const updated = await this.tournamentService.update(id, new CreateTournamentDto(
      Number(gameId), String(name).trim(), format, parsedMaxTeams,
      new Date(registrationDeadline), new Date(startDate), prizePool ? Number(prizePool) : 0
    ));

    if (updated.id === 0) { res.status(404).json({ success: false, message: "Tournament not found" }); return; }
    res.status(200).json({ success: true, data: updated });
    await this.auditLogService?.log({ userId: req.user?.id, action: "update_tournament", entity: "tournaments", entityId: id, ipAddress: req.ip });
  }

  private async delete(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const ok = await this.tournamentService.delete(id);
    res.status(ok ? 200 : 404).json({ success: ok, message: ok ? "Tournament deleted" : "Tournament not found" });
    if (ok) await this.auditLogService?.log({ userId: req.user?.id, action: "delete_tournament", entity: "tournaments", entityId: id, ipAddress: req.ip });
  }

  private async updateStatus(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) { res.status(400).json({ success: false, message: "Invalid id" }); return; }
    const { status } = req.body as { status?: string };
    const validStatuses = ["upcoming", "registration_open", "registration_closed", "ongoing", "completed", "cancelled"];
    if (!status || !validStatuses.includes(status)) { res.status(400).json({ success: false, message: "Valid status is required" }); return; }
    const ok = await this.tournamentService.updateStatus(id, status);
    res.status(ok ? 200 : 404).json({ success: ok, message: ok ? "Status updated." : "Tournament not found." });
    if (ok) await this.auditLogService?.log({ userId: req.user?.id, action: "update_tournament_status", entity: "tournaments", entityId: id, meta: { status }, ipAddress: req.ip });
  }

  public getRouter(): Router {
    return this.router;
  }
}