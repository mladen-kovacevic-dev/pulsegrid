import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ErrorBox } from "../../components/ui/UI";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import { gamesApi } from "../../api_services/games/GameAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import type { UserDto } from "../../models/user/UserTypes";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserDto[]>([]);
  const [tournamentCount, setTournamentCount] = useState(0);
  const [gameCount, setGameCount] = useState(0);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      setError("");
      const [usersRes, tournamentsRes, gamesRes] = await Promise.all([
        usersApi.getAll(),
        tournamentsApi.getAll(1, 100),
        gamesApi.getAll(1, 100),
      ]);
      if (!usersRes.success) { setError(usersRes.message); return; }
      setUsers(usersRes.data ?? []);
      if (tournamentsRes.success && tournamentsRes.data) setTournamentCount(tournamentsRes.data.total);
      if (gamesRes.success && gamesRes.data) setGameCount(gamesRes.data.total);
      setLoaded(true);
    };
    void load();
  }, []);

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.isActive).length;
  const adminUsers = users.filter((u) => u.role === "admin").length;

  const stats = [
    { label: "Total Users", value: totalUsers, icon: "◎", color: "#a5b4fc", bg: "rgba(99,102,241,0.15)" },
    { label: "Active Users", value: activeUsers, icon: "◉", color: "#34d399", bg: "rgba(16,185,129,0.15)" },
    { label: "Admins", value: adminUsers, icon: "⬡", color: "#fcd34d", bg: "rgba(245,158,11,0.15)" },
    { label: "Games", value: gameCount, icon: "◈", color: "#a5b4fc", bg: "rgba(99,102,241,0.15)" },
    { label: "Tournaments", value: tournamentCount, icon: "⚑", color: "#34d399", bg: "rgba(16,185,129,0.15)" },
  ];

  const quickLinks = [
    { to: "/admin/users", icon: "◎", label: "Users", desc: "Manage accounts and roles", color: "rgba(99,102,241,0.15)", border: "rgba(99,102,241,0.25)", iconColor: "#a5b4fc" },
    { to: "/admin/games", icon: "◈", label: "Games", desc: "Add and edit game catalog", color: "rgba(99,102,241,0.15)", border: "rgba(99,102,241,0.25)", iconColor: "#a5b4fc" },
    { to: "/admin/tournaments", icon: "⚑", label: "Tournaments", desc: "Create and manage tournaments", color: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)", iconColor: "#34d399" },
    { to: "/admin/matches", icon: "⊞", label: "Matches", desc: "Bracket and results", color: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.2)", iconColor: "#34d399" },
    { to: "/admin/health", icon: "◉", label: "Health", desc: "DB and API node status", color: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)", iconColor: "#fcd34d" },
    { to: "/admin/audit-log", icon: "≡", label: "Audit Log", desc: "Activity event log", color: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)", iconColor: "#fcd34d" },
  ];

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="animate-fade-in">
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {/* Hero */}
      <div className="relative rounded-2xl p-8 mb-8 overflow-hidden" style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))",
        border: "1px solid rgba(99,102,241,0.2)",
      }}>
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 80% 60% at 100% 0%, rgba(99,102,241,0.2), transparent)",
        }} />
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 60% 50% at 0% 100%, rgba(139,92,246,0.12), transparent)",
        }} />
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: "linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)",
          backgroundSize: "30px 30px",
        }} />

        {/* Floating orbs */}
        <div className="absolute top-4 right-16 w-24 h-24 rounded-full pointer-events-none" style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.2), transparent 70%)",
          animation: "float-orb 6s ease-in-out infinite",
        }} />
        <div className="absolute bottom-4 right-8 w-16 h-16 rounded-full pointer-events-none" style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.15), transparent 70%)",
          animation: "float-orb 8s ease-in-out infinite reverse",
        }} />

        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.6)" }}>
              Admin Panel · PulseGrid
            </p>
            <h1 className="text-3xl font-bold gradient-text mb-2 flex items-center gap-3">
              {greeting}, {user?.username ?? "Admin"}
              <span className="text-xs font-mono px-2 py-1 rounded-lg" style={{
                background: "rgba(245,158,11,0.1)",
                border: "1px solid rgba(245,158,11,0.2)",
                color: "#fcd34d",
                verticalAlign: "middle",
              }}>⭐ Admin</span>
            </h1>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
              Manage the platform — users, games, tournaments and matches in one place.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xs font-mono px-3 py-1.5 rounded-xl" style={{
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.2)",
              color: "#34d399",
            }}>
              ● System Online
            </span>
            <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
              {now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
        System Overview
      </p>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        {stats.map((stat, i) => (
          <div key={stat.label} className="rounded-2xl p-4 card-hover animate-fade-in" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
            border: "1px solid rgba(99,102,241,0.1)",
            animationDelay: `${i * 0.08}s`,
          }}>
            <div className="flex items-center justify-between mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{
                background: stat.bg,
                border: `1px solid ${stat.color}30`,
              }}>
                <span style={{ color: stat.color }}>{stat.icon}</span>
              </div>
              {loaded && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded" style={{
                  background: "rgba(16,185,129,0.08)",
                  color: "rgba(52,211,153,0.6)",
                }}>live</span>
              )}
            </div>
            <p className="text-3xl font-bold text-white mb-1" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.3)" }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
        Quick Access
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {quickLinks.map((link, i) => (
          <Link
            key={link.to}
            to={link.to}
            className="rounded-2xl p-5 card-hover flex items-start gap-4 animate-fade-in"
            style={{
              background: "rgba(99,102,241,0.04)",
              border: "1px solid rgba(99,102,241,0.08)",
              textDecoration: "none",
              animationDelay: `${i * 0.08}s`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = link.color;
              e.currentTarget.style.borderColor = link.border;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(99,102,241,0.04)";
              e.currentTarget.style.borderColor = "rgba(99,102,241,0.08)";
            }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all" style={{
              background: link.color,
              border: `1px solid ${link.border}`,
            }}>
              <span className="text-lg" style={{ color: link.iconColor }}>{link.icon}</span>
            </div>
            <div>
              <h3 className="text-white font-semibold text-sm mb-0.5">{link.label}</h3>
              <p className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>{link.desc}</p>
            </div>
            <span className="ml-auto text-xs self-center" style={{ color: "rgba(99,102,241,0.3)" }}>→</span>
          </Link>
        ))}
      </div>
    </div>
  );
}