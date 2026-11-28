import { Request, Response, Router } from "express";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class AuditLogController {
  private readonly router = Router();

  public constructor(private readonly auditLogService: IAuditLogService) {
    this.router.get("/audit-log", authenticate, authorize(UserRole.ADMIN), this.getAll.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const page = parseInt(String(req.query.page ?? "1"), 10);
    const limit = parseInt(String(req.query.limit ?? "50"), 10);
    const result = await this.auditLogService.getAll(page, limit);
    res.status(200).json({ success: true, data: result });
  }

  public getRouter(): Router {
    return this.router;
  }
}
