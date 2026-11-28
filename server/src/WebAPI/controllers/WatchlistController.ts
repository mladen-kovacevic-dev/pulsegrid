import { Request, Response, Router } from "express";
import { UserRole } from "../../Domain/enums/UserRole";
import { IWatchlistService } from "../../Domain/services/watchlist/IWatchlistService";
import { authenticate } from "../../Middlewares/authentification/AuthMiddleware";
import { authorize } from "../../Middlewares/authorization/AuthorizeMiddleware";

export class WatchlistController {
  private readonly router = Router();

  public constructor(private readonly watchlistService: IWatchlistService) {
    this.router.get("/watchlist", authenticate, authorize(UserRole.USER), this.getMine.bind(this));
    this.router.post("/watchlist/:tournamentId", authenticate, authorize(UserRole.USER), this.add.bind(this));
    this.router.delete("/watchlist/:tournamentId", authenticate, authorize(UserRole.USER), this.remove.bind(this));
  }

  private async getMine(req: Request, res: Response): Promise<void> {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ success: false, message: "Nedostaje korisnik" });
      return;
    }

    const items = await this.watchlistService.getByUserId(userId);
    res.status(200).json({ success: true, data: items });
  }

  private async add(req: Request, res: Response): Promise<void> {
    const userId = req.user?.id;
    const tournamentId = parseInt(req.params.tournamentId as string, 10);

    if (!userId || isNaN(tournamentId)) {
      res.status(400).json({ success: false, message: "Invalid parameters" });
      return;
    }

    const item = await this.watchlistService.add(userId, tournamentId);
    if (!item) {
      res.status(404).json({ success: false, message: "Tournament not found or watchlist update failed" });
      return;
    }

    res.status(201).json({ success: true, data: item });
  }

  private async remove(req: Request, res: Response): Promise<void> {
    const userId = req.user?.id;
    const tournamentId = parseInt(req.params.tournamentId as string, 10);

    if (!userId || isNaN(tournamentId)) {
      res.status(400).json({ success: false, message: "Invalid parameters" });
      return;
    }

    const ok = await this.watchlistService.remove(userId, tournamentId);
    if (!ok) {
      res.status(404).json({ success: false, message: "Watchlist item not found" });
      return;
    }

    res.status(200).json({ success: true, message: "Removed from watchlist" });
  }

  public getRouter(): Router {
    return this.router;
  }
}
