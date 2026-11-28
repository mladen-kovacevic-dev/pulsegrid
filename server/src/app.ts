import "dotenv/config";
import express from "express";
import cors from "cors";

import { ConsoleLoggerService } from "./Services/logger/ConsoleLoggerService";
import { DbManager } from "./Database/connection/DbConnectionPool";

import { UserRepository } from "./Database/repositories/users/UserRepository";
import { GameRepository } from "./Database/repositories/games/GameRepository";
import { TeamRepository } from "./Database/repositories/teams/TeamRepository";
import { TeamMemberRepository } from "./Database/repositories/team_members/TeamMemberRepository";
import { TeamInvitationRepository } from "./Database/repositories/team_invitations/TeamInvitationRepository";
import { TournamentRepository } from "./Database/repositories/tournaments/TournamentRepository";
import { TournamentRegistrationRepository } from "./Database/repositories/tournament_registrations/TournamentRegistrationRepository";
import { WatchlistRepository } from "./Database/repositories/watchlist/WatchlistRepository";
import { MatchRepository } from "./Database/repositories/matches/MatchRepository";
import { MatchPlayerRepository } from "./Database/repositories/match_players/MatchPlayerRepository";
import { AuditLogRepository } from "./Database/repositories/audit_log/AuditLogRepository";

import { AuthService } from "./Services/auth/AuthService";
import { UserService } from "./Services/users/UserService";
import { GameService } from "./Services/games/GameService";
import { TeamService } from "./Services/teams/TeamService";
import { TeamMemberService } from "./Services/team_members/TeamMemberService";
import { TeamInvitationService } from "./Services/team_invitations/TeamInvitationService";
import { TournamentService } from "./Services/tournaments/TournamentService";
import { TournamentRegistrationService } from "./Services/tournament_registrations/TournamentRegistrationService";
import { WatchlistService } from "./Services/watchlist/WatchlistService";
import { MatchService } from "./Services/matches/MatchService";
import { MatchPlayerService } from "./Services/match_players/MatchPlayerService";
import { AuditLogService } from "./Services/audit_log/AuditLogService";

import { AuthController } from "./WebAPI/controllers/AuthController";
import { UserController } from "./WebAPI/controllers/UserController";
import { GameController } from "./WebAPI/controllers/GameController";
import { TeamController } from "./WebAPI/controllers/TeamController";
import { TeamMemberController } from "./WebAPI/controllers/TeamMemberController";
import { TeamInvitationController } from "./WebAPI/controllers/TeamInvitationController";
import { TournamentController } from "./WebAPI/controllers/TournamentController";
import { TournamentRegistrationController } from "./WebAPI/controllers/TournamentRegistrationController";
import { WatchlistController } from "./WebAPI/controllers/WatchlistController";
import { MatchController } from "./WebAPI/controllers/MatchController";
import { MatchPlayerController } from "./WebAPI/controllers/MatchPlayerController";
import { AuditLogController } from "./WebAPI/controllers/AuditLogController";

import { HealthService } from "./Services/health/HealthService";
import { HealthController } from "./WebAPI/controllers/HealthController";

export const logger = new ConsoleLoggerService();
export const db = new DbManager(logger);

// Repositories
const userRepo = new UserRepository(db, logger);
const gameRepo = new GameRepository(db, logger);
const teamRepo = new TeamRepository(db, logger);
const teamMemberRepo = new TeamMemberRepository(db, logger);
const teamInvitationRepo = new TeamInvitationRepository(db, logger);
const tournamentRepo = new TournamentRepository(db, logger);
const tournamentRegistrationRepo = new TournamentRegistrationRepository(db, logger);
const watchlistRepo = new WatchlistRepository(db, logger);
const matchRepo = new MatchRepository(db, logger);
const matchPlayerRepo = new MatchPlayerRepository(db, logger);
const auditLogRepo = new AuditLogRepository(db, logger);
// Services
const healthService = new HealthService(db);
const authService = new AuthService(userRepo);
const userService = new UserService(userRepo);
const gameService = new GameService(gameRepo);
const teamService = new TeamService(teamRepo, teamMemberRepo);
const teamMemberService = new TeamMemberService(teamMemberRepo);
const teamInvitationService = new TeamInvitationService(teamInvitationRepo, teamMemberRepo);
const tournamentService = new TournamentService(tournamentRepo, tournamentRegistrationRepo, matchRepo);
const tournamentRegistrationService = new TournamentRegistrationService(tournamentRegistrationRepo, tournamentRepo, teamMemberRepo);
const watchlistService = new WatchlistService(watchlistRepo);
const matchService = new MatchService(matchRepo);
const matchPlayerService = new MatchPlayerService(matchPlayerRepo, matchRepo, teamMemberRepo);
const auditLogService = new AuditLogService(auditLogRepo);
// Express
const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ?? "*" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use("/api/v1", new HealthController(healthService).getRouter());
app.use("/api/v1", new AuthController(authService, auditLogService).getRouter());
app.use("/api/v1", new UserController(userService, auditLogService).getRouter());
app.use("/api/v1", new GameController(gameService, auditLogService).getRouter());
app.use("/api/v1", new TeamController(teamService).getRouter());
app.use("/api/v1", new TeamMemberController(teamMemberService).getRouter());
app.use("/api/v1", new TeamInvitationController(teamInvitationService).getRouter());
app.use("/api/v1", new TournamentController(tournamentService, auditLogService).getRouter());
app.use("/api/v1", new TournamentRegistrationController(tournamentRegistrationService, auditLogService).getRouter());
app.use("/api/v1", new WatchlistController(watchlistService).getRouter());
app.use("/api/v1", new MatchController(matchService).getRouter());
app.use("/api/v1", new MatchPlayerController(matchPlayerService).getRouter());
app.use("/api/v1", new AuditLogController(auditLogService).getRouter());
export default app;
