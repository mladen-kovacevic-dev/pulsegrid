import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/protected_route/ProtectedRoute";
import PublicTeamPage from "./pages/public/PublicTeamPage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import NotFoundPage from "./pages/not_found/NotFoundPage";
import TeamMembersPage from "./pages/admin/TeamMembersPage";
import MyInvitationsPage from "./pages/user/MyInvitationsPage";
import MyTeamsPage from "./pages/user/MyTeamsPage";
import WatchlistPage from "./pages/user/WatchlistPage";
import TournamentsPage from "./pages/admin/TournamentsPage";
import TournamentRegistrationsPage from "./pages/admin/TournamentRegistrationsPage";
import HealthPage from "./pages/admin/HealthPage";
import MatchesPage from "./pages/admin/MatchesPage";
import AuditLogPage from "./pages/admin/AuditLogPage";
import PublicHomePage from "./pages/public/PublicHomePage";
import PublicGamesPage from "./pages/public/PublicGamesPage";
import PublicTournamentsPage from "./pages/public/PublicTournamentsPage";
import PublicTournamentDetailsPage from "./pages/public/PublicTournamentDetailsPage";
import UserTournamentsPage from "./pages/user/UserTournamentsPage";
import UserGamesPage from "./pages/user/UserGamesPage";
import UserDashboard from "./pages/user/UserDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UsersPage from "./pages/admin/UsersPage";
import GamesPage from "./pages/admin/GamesPage";
import TeamsPage from "./pages/admin/TeamsPage";
import UserTournamentDetailsPage from "./pages/user/UserTournamentDetailsPage";
import UserTeamPage from "./pages/user/UserTeamPage";
import AdminTeamPage from "./pages/admin/AdminTeamPage";
import PublicMatchPage from "./pages/public/PublicMatchPage";
import MyMatchesPage from "./pages/user/MyMatchesPage";
import ProfilePage from "./pages/user/ProfilePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicHomePage />} />
      <Route path="/games" element={<PublicGamesPage />} />
      <Route path="/tournaments" element={<PublicTournamentsPage />} />
      <Route path="/tournaments/:id" element={<PublicTournamentDetailsPage />} />
      <Route path="/teams/:id" element={<PublicTeamPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/matches/:id" element={<PublicMatchPage />} />

      {/* User routes */}
      <Route path="/dashboard" element={<ProtectedRoute requiredRole="user"><UserDashboard /></ProtectedRoute>} />
      <Route path="/my-teams" element={<ProtectedRoute requiredRole="user"><MyTeamsPage /></ProtectedRoute>} />
      <Route path="/invitations" element={<ProtectedRoute requiredRole="user"><MyInvitationsPage /></ProtectedRoute>} />
      <Route path="/watchlist" element={<ProtectedRoute requiredRole="user"><WatchlistPage /></ProtectedRoute>} />
      <Route path="/user/teams/:id" element={<ProtectedRoute requiredRole="user"><UserTeamPage /></ProtectedRoute>} />
      <Route path="/my-matches" element={<ProtectedRoute requiredRole="user"><MyMatchesPage /></ProtectedRoute>} />
      <Route path="/user/tournaments" element={<ProtectedRoute requiredRole="user"><UserTournamentsPage /></ProtectedRoute>} />
      <Route path="/user/games" element={<ProtectedRoute requiredRole="user"><UserGamesPage /></ProtectedRoute>} />
      <Route path="/user/tournaments/:id" element={<ProtectedRoute requiredRole="user"><UserTournamentDetailsPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute requiredRole="user"><ProfilePage /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requiredRole="admin"><UsersPage /></ProtectedRoute>} />
      <Route path="/admin/games" element={<ProtectedRoute requiredRole="admin"><GamesPage /></ProtectedRoute>} />
      <Route path="/admin/tournaments" element={<ProtectedRoute requiredRole="admin"><TournamentsPage /></ProtectedRoute>} />
      <Route path="/admin/tournaments/:tournamentId/registrations" element={<ProtectedRoute requiredRole="admin"><TournamentRegistrationsPage /></ProtectedRoute>} />
      <Route path="/admin/health" element={<ProtectedRoute requiredRole="admin"><HealthPage /></ProtectedRoute>} />
      <Route path="/admin/matches" element={<ProtectedRoute requiredRole="admin"><MatchesPage /></ProtectedRoute>} />
      <Route path="/admin/audit-log" element={<ProtectedRoute requiredRole="admin"><AuditLogPage /></ProtectedRoute>} />
      <Route path="/admin/teams" element={<ProtectedRoute requiredRole="admin"><TeamsPage /></ProtectedRoute>} />
      <Route path="/admin/teams/:teamId/members" element={<ProtectedRoute requiredRole="admin"><TeamMembersPage /></ProtectedRoute>} />
      <Route path="/admin/teams/:id/profile" element={<ProtectedRoute requiredRole="admin"><AdminTeamPage /></ProtectedRoute>} />

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  );
}