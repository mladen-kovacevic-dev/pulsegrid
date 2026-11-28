import { type ReactNode, useEffect } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { usersApi } from "../../api_services/users/UsersAPIService";

const userNav = [
  { to: "/dashboard", label: "Dashboard", icon: "⬡" },
  { to: "/my-teams", label: "My Teams", icon: "◇" },
  { to: "/my-matches", label: "My Matches", icon: "⊞" },
  { to: "/watchlist", label: "Watchlist", icon: "◎" },
  { to: "/invitations", label: "Invitations", icon: "✉" },
  { to: "/user/tournaments", label: "Tournaments", icon: "⚑" },
  { to: "/user/games", label: "Games", icon: "◈" },
  { to: "/profile", label: "Profile", icon: "◐" },
];

const adminNav = [
  { to: "/admin", label: "Dashboard", icon: "⬡" },
  { to: "/admin/users", label: "Users", icon: "◎" },
  { to: "/admin/games", label: "Games", icon: "◈" },
  { to: "/admin/teams", label: "Teams", icon: "◇" },
  { to: "/admin/tournaments", label: "Tournaments", icon: "⚑" },
  { to: "/admin/matches", label: "Matches", icon: "⊞" },
  { to: "/admin/health", label: "Health", icon: "◉" },
  { to: "/admin/audit-log", label: "Audit Log", icon: "≡" },
  { to: "/invitations", label: "Invitations", icon: "✉" },
  { to: "/profile", label: "Profile", icon: "◐" },
];

export function Layout({ children }: { children: ReactNode }) {
  const { user, logout, avatarUrl, updateAvatar } = useAuth();
  const navigate = useNavigate();
  const nav = user?.role === "admin" ? adminNav : userNav;
  const location = useLocation();

  useEffect(() => {
    if (!user) return;
    if (avatarUrl !== null) return; 
    usersApi.getById(user.id).then((res) => {
      if (res.success && res.data) updateAvatar(res.data.avatar ?? null);
    });
  }, [user?.id]);

  return (
    <div className="flex min-h-screen" style={{ background: "#05060f" }}>
      <aside className="w-60 shrink-0 flex flex-col" style={{
        background: "rgba(5,6,15,0.95)",
        borderRight: "1px solid rgba(99,102,241,0.1)",
        backdropFilter: "blur(20px)",
      }}>
        {/* Logo */}
        <div className="px-5 h-16 flex items-center gap-3" style={{ borderBottom: "1px solid rgba(99,102,241,0.1)" }}>
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
            border: "1px solid rgba(99,102,241,0.3)",
            boxShadow: "0 0 12px rgba(99,102,241,0.2)",
          }}>
            <span className="text-indigo-400 text-sm font-bold">P</span>
          </div>
          <div>
            <p className="text-sm font-bold text-white tracking-tight gradient-text-accent">PulseGrid</p>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>{user?.role}</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 flex flex-col gap-0.5 overflow-y-auto">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${isActive
                  ? "nav-active text-white"
                  : "text-white/35 hover:text-white/75 border border-transparent"
                }`
              }
              style={({ isActive }) => isActive ? {
                background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))",
                border: "1px solid rgba(99,102,241,0.25)",
                boxShadow: "0 0 12px rgba(99,102,241,0.1)",
              } : {}}
            >
              {({ isActive }) => (
                <>
                  <span className={`text-base leading-none w-5 text-center transition-colors ${isActive ? "text-indigo-400" : ""}`}>
                    {item.icon}
                  </span>
                  <span className="font-medium">{item.label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 dot-pulse" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="px-4 py-4" style={{ borderTop: "1px solid rgba(99,102,241,0.1)" }}>
          <div className="flex items-center gap-3 mb-3 p-2 rounded-xl" style={{ background: "rgba(99,102,241,0.05)" }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center font-semibold text-sm overflow-hidden shrink-0" style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
              border: "1px solid rgba(99,102,241,0.2)",
              color: "#a5b4fc",
            }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                user?.username?.[0]?.toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white/80 truncate">{user?.username}</p>
              <p className="text-[10px]" style={{ color: "rgba(99,102,241,0.5)" }}>{user?.role}</p>
            </div>
          </div>
          <button
            onClick={async () => { await logout(); navigate("/login"); }}
            className="text-xs w-full text-left px-2 py-1.5 rounded-lg transition-all hover:bg-red-500/10 hover:text-red-400"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            Sign out →
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div
          key={location.pathname}
          className="max-w-5xl mx-auto px-8 py-8 animate-fade-in"
        >
          {children}
        </div>
      </main>
    </div>
  );
}