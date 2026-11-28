import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { UserRole } from "../../Domain/enums/UserRole";
import { JwtPayload } from "../../Domain/types/JwtPayload";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ success: false, message: "Nedostaje token" });
    return;
  }

  const token = header.slice(7);
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    res.status(500).json({
      success: false,
      message: "Serverska greska: JWT_SECRET nije konfigurisan",
    });
    return;
  }

  const decoded = (() => {
    try {
      return jwt.verify(token, jwtSecret) as JwtPayload;
    } catch {
      return null;
    }
  })();

  if (!decoded) {
    res.status(401).json({ success: false, message: "Nevazeci token" });
    return;
  }

  req.user = {
    id: decoded.id,
    username: decoded.username,
    role: decoded.role as UserRole,
  };
  next();
};
