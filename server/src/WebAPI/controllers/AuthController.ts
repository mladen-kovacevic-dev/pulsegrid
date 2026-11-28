import { Request, Response, Router } from "express";
import jwt from "jsonwebtoken";
import { IAuthService } from "../../Domain/services/auth/IAuthService";
import { ValidationResult } from "../../Domain/types/ValidationResult";
import { validateLogin } from "../validators/auth/validateLogin";
import { validateRegister } from "../validators/auth/validateRegister";
import { UserRole } from "../../Domain/enums/UserRole";
import { IAuditLogService } from "../../Domain/services/audit_log/IAuditLogService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";

export class AuthController {
  private readonly router = Router();

  public constructor(
    private readonly authService: IAuthService,
    private readonly auditLogService?: IAuditLogService,
  ) {
    this.router.post("/auth/login", this.login.bind(this));
    this.router.post("/auth/register", this.register.bind(this));
    this.router.post("/auth/logout", authenticate, this.logout.bind(this));
  }

  private async login(req: Request, res: Response): Promise<void> {
    const { username, password } = req.body as {
      username?: string;
      password?: string;
    };


    const validationResult: ValidationResult = validateLogin(
      username ?? "",
      password ?? "",
    );

    if (!validationResult.valid) {
      res.status(400).json({
        success: false,
        message: validationResult.message,
        errors: validationResult.errors,
      });
      return;
    }

    const result = await this.authService.login(username!, password!);
    if (result.id === 0) {
      res.status(401).json({
        success: false,
        message: "Korisnicko ime ili lozinka nisu ispravni",
      });
      return;
    }

    await this.auditLogService?.log({
      userId: result.id,
      action: "login",
      entity: "users",
      entityId: result.id,
      ipAddress: req.ip,
    });

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      res.status(500).json({
        success: false,
        message: "Serverska greska: JWT_SECRET nije konfigurisan",
      });
      return;
    }

    const token = jwt.sign(
      { id: result.id, username: result.username, role: result.role },
      jwtSecret,
      { expiresIn: "24h" },
    );

    res.status(200).json({
      success: true,
      message: "Uspesna prijava",
      data: token,
    });
  }

  private async register(req: Request, res: Response): Promise<void> {
    const { username, email, password, fullName, avatar } = req.body as {
      username?: string;
      email?: string;
      password?: string;
      fullName?: string | null;
      avatar?: string | null;
    };

    const validationResult: ValidationResult = validateRegister(
      username ?? "",
      email ?? "",
      password ?? "",
    );

    if (!validationResult.valid) {
      res.status(400).json({
        success: false,
        message: validationResult.message,
        errors: validationResult.errors,
      });
      return;
    }

    const result = await this.authService.register(
      username!,
      email!,
      UserRole.USER,
      password!,
      fullName ?? null,
      avatar ?? null,
    );

    if (result.id === 0) {
      res.status(409).json({
        success: false,
        message: "Korisnicko ime ili email su vec zauzeti",
      });
      return;
    }

    await this.auditLogService?.log({
      userId: result.id,
      action: "register",
      entity: "users",
      entityId: result.id,
      ipAddress: req.ip,
    });

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      res.status(500).json({ success: false, message: "Serverska greska: JWT_SECRET nije konfigurisan" });
      return;
    }

    const token = jwt.sign(
      { id: result.id, username: result.username, role: result.role },
      jwtSecret,
      { expiresIn: "24h" },
    );

    res.status(201).json({ success: true, message: "Uspesna registracija", data: token });
  }
  private async logout(req: Request, res: Response): Promise<void> {
    await this.auditLogService?.log({
      userId: req.user?.id,
      action: "logout",
      entity: "users",
      entityId: req.user?.id,
      ipAddress: req.ip,
    });
    res.status(200).json({ success: true, message: "Logged out successfully." });
  }
  public getRouter(): Router {
    return this.router;
  }
}
