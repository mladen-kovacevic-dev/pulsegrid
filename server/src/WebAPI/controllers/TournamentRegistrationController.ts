import { Request, Response, Router } from "express";
import { ITournamentRegistrationService } from "../../Domain/services/tournament_registrations/ITournamentRegistrationService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";

export class TournamentRegistrationController {
  private readonly router = Router();

  public constructor(private readonly registrationService: ITournamentRegistrationService, private readonly auditLogService?: IAuditLogService) {
    this.router.post("/tournaments/:tournamentId/register", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.register.bind(this));
    this.router.get("/tournaments/:tournamentId/registrations", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.getByTournamentId.bind(this));
    this.router.patch("/tournaments/:tournamentId/registrations/:teamId/status", authenticate, authorize(UserRole.ADMIN), this.updateStatus.bind(this));
  }

  private async register(req: Request, res: Response): Promise<void> {
    const tournamentId = parseInt(req.params.tournamentId as string, 10);
    const { teamId } = req.body as { teamId?: number };

    if (isNaN(tournamentId) || !teamId) {
      res.status(400).json({ success: false, message: "Invalid parameters" });
      return;
    }

    const result = await this.registrationService.register(Number(teamId), tournamentId, req.user!.id);

    if (!result.success) {
      res.status(409).json({ success: false, message: result.message });
      return;
    }

    res.status(201).json({ success: true, message: result.message, data: result.registration });
    await this.auditLogService?.log({
      userId: (req as { user?: { id: number } }).user?.id,
      action: "register_team",
      entity: "tournament_registrations",
      entityId: tournamentId,
      meta: { teamId },
      ipAddress: req.ip,
    });
  }

  private async getByTournamentId(req: Request, res: Response): Promise<void> {
    const tournamentId = parseInt(req.params.tournamentId as string, 10);

    if (isNaN(tournamentId)) {
      res.status(400).json({ success: false, message: "Invalid tournament id" });
      return;
    }

    const registrations = await this.registrationService.getByTournamentId(tournamentId);
    res.status(200).json({ success: true, data: registrations });
  }

  private async updateStatus(req: Request, res: Response): Promise<void> {
    const tournamentId = parseInt(req.params.tournamentId as string, 10);
    const teamId = parseInt(req.params.teamId as string, 10);
    const { status, seed } = req.body as { status?: string; seed?: number | null };

    const validStatuses = ["pending", "confirmed", "disqualified"];
    if (isNaN(tournamentId) || isNaN(teamId) || !status || !validStatuses.includes(status)) {
      res.status(400).json({ success: false, message: "Invalid parameters" });
      return;
    }

    const ok = await this.registrationService.updateStatus(teamId, tournamentId, status, seed ?? null);
    if (!ok) {
      res.status(404).json({ success: false, message: "Registration not found" });
      return;
    }

    res.status(200).json({ success: true, message: "Status updated" });
    await this.auditLogService?.log({
      userId: req.user?.id,
      action: "update_registration_status",
      entity: "tournament_registrations",
      entityId: tournamentId,
      meta: { teamId, status, seed },
      ipAddress: req.ip,
    });
  }

  public getRouter(): Router { return this.router; }
}
