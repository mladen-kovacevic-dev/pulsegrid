import { Request, Response, Router } from "express";
import { IUserService } from "../../Domain/services/users/IUserService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";

export class UserController {
  private readonly router = Router();

  public constructor(
    private readonly userService: IUserService,
    private readonly auditLogService?: IAuditLogService,
  ) {
    this.router.get("/users", authenticate, authorize(UserRole.ADMIN), this.getAll.bind(this));
    this.router.get("/users/search/by-username", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.searchByUsername.bind(this));
    this.router.get("/users/:id/profile", this.getById.bind(this));
    this.router.patch("/users/me", authenticate, authorize(UserRole.USER, UserRole.ADMIN), this.updateMe.bind(this));
    this.router.get("/users/:id", authenticate, authorize(UserRole.ADMIN, UserRole.USER), this.getById.bind(this));
    this.router.patch("/users/:id/deactivate", authenticate, authorize(UserRole.ADMIN), this.deactivate.bind(this));
    this.router.patch("/users/:id/role", authenticate, authorize(UserRole.ADMIN), this.changeRole.bind(this));
  }

  private async getAll(req: Request, res: Response): Promise<void> {
    const users = await this.userService.getAll();
    res.status(200).json({ success: true, data: users });
  }

  private async searchByUsername(req: Request, res: Response): Promise<void> {
    const query = String(req.query.query ?? "").trim();
    if (!query) {
      res.status(400).json({ success: false, message: "Query is required" });
      return;
    }
    const users = await this.userService.searchByUsername(query);
    res.status(200).json({ success: true, data: users });
  }

  private async getById(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }
    const user = await this.userService.getById(id);
    if (!user) {
      res.status(404).json({ success: false, message: "User not found" });
      return;
    }
    res.status(200).json({ success: true, data: user });
  }

  private async deactivate(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }
    const ok = await this.userService.deactivate(id);
    res.status(ok ? 200 : 500).json({
      success: ok,
      message: ok ? "User deactivated" : "Failed to deactivate user",
    });
    if (ok) await this.auditLogService?.log({
      userId: (req as { user?: { id: number } }).user?.id,
      action: "deactivate_user",
      entity: "users",
      entityId: id,
      ipAddress: req.ip,
    });
  }

  private async changeRole(req: Request, res: Response): Promise<void> {
    const id = parseInt(req.params.id as string, 10);
    if (isNaN(id)) {
      res.status(400).json({ success: false, message: "Invalid id" });
      return;
    }
    const { role } = req.body as { role?: string };
    const validRoles = ["user", "admin"];
    if (!role || !validRoles.includes(role)) {
      res.status(400).json({ success: false, message: "Valid role is required (user or admin)" });
      return;
    }
    const ok = await this.userService.changeRole(id, role);
    res.status(ok ? 200 : 404).json({
      success: ok,
      message: ok ? "Role updated" : "User not found",
    });
    if (ok) await this.auditLogService?.log({
      userId: (req as { user?: { id: number } }).user?.id,
      action: "change_role",
      entity: "users",
      entityId: id,
      meta: { newRole: role },
      ipAddress: req.ip,
    });
  }
  private async updateMe(req: Request, res: Response): Promise<void> {
    const { username, email, fullName, avatar } = req.body as {
      username?: string;
      email?: string;
      fullName?: string | null;
      avatar?: string | null;
    };

    if (!username || !String(username).trim()) {
      res.status(400).json({ success: false, message: "Username is required" });
      return;
    }

    if (!email || !String(email).trim()) {
      res.status(400).json({ success: false, message: "Email is required" });
      return;
    }

    const ok = await this.userService.update(
      req.user!.id,
      String(username).trim(),
      String(email).trim(),
      fullName ?? null,
      avatar ?? null
    );

    if (!ok) {
      res.status(400).json({ success: false, message: "Failed to update profile" });
      return;
    }
    res.status(200).json({ success: true, message: "Profile updated successfully." });
    await this.auditLogService?.log({
      userId: req.user?.id,
      action: "update_profile",
      entity: "users",
      entityId: req.user!.id,
      ipAddress: req.ip,
    });
  }
  public getRouter(): Router {
    return this.router;
  }
}