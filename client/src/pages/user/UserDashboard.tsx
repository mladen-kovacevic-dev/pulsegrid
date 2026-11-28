import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { watchlistApi } from "../../api_services/watchlist/WatchlistAPIService";
import { matchesApi } from "../../api_services/matches/MatchAPIService";
import { Spinner, StatusBadge } from "../../components/ui/UI";
import type { WatchlistItemDto } from "../../models/watchlist/WatchlistItemDto";
import type { MatchDto } from "../../models/matches/MatchDto";

export default function UserDashboard() {
  const { user, avatarUrl } = useAuth();
  const [watchlist, setWatchlist] = useState<WatchlistItemDto[]>([]);
  const [recentMatches, setRecentMatches] = useState<Record<number, MatchDto[]>>({});
  const [loadingWatchlist, setLoadingWatchlist] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await watchlistApi.getMine();
      if (res.success && res.data) {
        setWatchlist(res.data);
        const matchResults = await Promise.all(
          res.data.map((item) => matchesApi.getByTournamentId(item.tournamentId))
        );
        const map: Record<number, MatchDto[]> = {};
        matchResults.forEach((r, i) => {
          if (r.success && r.data) {
            map[res.data![i].tournamentId] = r.data
              .filter((m) => m.status === "completed")
              .slice(-2);
          }
        });
        setRecentMatches(map);
      }
      setLoadingWatchlist(false);
    };
    void load();
  }, []);

  const quickLinks = [
    { to: "/my-teams", icon: "◇", label: "My Teams", desc: "Manage your teams, invite players and register for tournaments.", color: "rgba(99,102,241,0.08)", border: "rgba(99,102,241,0.18)", accent: "#a5b4fc" },
    { to: "/user/tournaments", icon: "⚑", label: "Tournaments", desc: "Browse all active and upcoming tournaments. Register your team and compete.", color: "rgba(16,185,129,0.06)", border: "rgba(16,185,129,0.15)", accent: "#34d399" },
    { to: "/user/games", icon: "◈", label: "Games", desc: "Explore all supported esports titles and find tournaments for your game.", color: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.18)", accent: "#c4b5fd" },
    { to: "/watchlist", icon: "◎", label: "Watchlist", desc: "Track tournaments you are interested in and never miss a match.", color: "rgba(99,102,241,0.06)", border: "rgba(99,102,241,0.12)", accent: "#a5b4fc" },
    { to: "/invitations", icon: "✉", label: "Invitations", desc: "View team invitations you have received from team captains.", color: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)", accent: "#fcd34d" },
  ];

  const steps = [
    { num: "01", text: "Create a team in the My Teams section" },
    { num: "02", text: "Invite players to join your team" },
    { num: "03", text: "Browse games and find a tournament" },
    { num: "04", text: "Register your team for the tournament" },
    { num: "05", text: "Track the bracket and match results" },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="relative rounded-2xl p-8 mb-8 overflow-hidden" style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.06))",
        border: "1px solid rgba(99,102,241,0.15)",
      }}>
        <div className="absolute top-0 right-0 w-72 h-72 pointer-events-none" style={{
          background: "radial-gradient(circle, rgba(99,102,241,0.12), transparent 70%)",
        }} />
        <div className="absolute bottom-0 left-0 w-48 h-48 pointer-events-none" style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.08), transparent 70%)",
        }} />
        <div className="relative">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0 overflow-hidden" style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
              border: "1px solid rgba(99,102,241,0.3)",
              boxShadow: "0 0 20px rgba(99,102,241,0.15)",
              color: "#a5b4fc",
            }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                user?.username?.[0]?.toUpperCase()
              )}
            </div>
            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.6)" }}>
                Welcome back
              </p>
              <h1 className="text-2xl font-bold gradient-text">{user?.username}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium" style={{
              background: "rgba(99,102,241,0.1)",
              border: "1px solid rgba(99,102,241,0.2)",
              color: "#a5b4fc",
            }}>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 dot-pulse" />
              {user?.role}
            </span>
            <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
              ID #{user?.id}
            </span>
          </div>
        </div>
      </div>

      {/* Watched Tournaments */}
      {watchlist.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>
              Watched Tournaments
            </p>
            <Link to="/watchlist" className="text-xs font-mono transition-all" style={{ color: "rgba(99,102,241,0.4)" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#a5b4fc"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(99,102,241,0.4)"; }}>
              View all →
            </Link>
          </div>
          {loadingWatchlist ? (
            <div className="flex justify-center py-8"><Spinner /></div>
          ) : (
            <div className="flex flex-col gap-3">
              {watchlist.slice(0, 3).map((item, i) => (
                <div key={item.tournamentId} className="rounded-2xl p-5 animate-fade-in" style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                  border: "1px solid rgba(99,102,241,0.08)",
                  animationDelay: `${i * 0.08}s`,
                }}>
                  <div className="flex items-start justify-between gap-4 flex-wrap mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold text-sm">{item.tournamentName}</h3>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
                        {item.format?.replace("_", " ")} · {new Date(item.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <Link to={`/user/tournaments/${item.tournamentId}`}
                      className="text-xs px-3 py-1.5 rounded-lg transition-all shrink-0"
                      style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
                      View →
                    </Link>
                  </div>

                  {/* Recent match results */}
                  {recentMatches[item.tournamentId]?.length > 0 && (
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.4)" }}>
                        Latest Results
                      </p>
                      <div className="flex flex-col gap-1">
                        {recentMatches[item.tournamentId].map((match) => (
                          <div key={match.id} className="flex items-center justify-between rounded-lg px-3 py-2" style={{
                            background: "rgba(16,185,129,0.04)",
                            border: "1px solid rgba(16,185,129,0.08)",
                          }}>
                            <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.35)" }}>
                              Round {match.round}
                            </span>
                            <span className="text-xs font-mono font-bold" style={{ color: "#34d399" }}>
                              {match.score}
                            </span>
                            <StatusBadge status={match.status} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Quick links */}
      <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
        Quick access
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 mb-8">
        {quickLinks.map((link, i) => (
          <Link key={link.to} to={link.to}
            className="rounded-2xl p-5 card-hover flex items-start gap-4 animate-fade-in"
            style={{ background: link.color, border: `1px solid ${link.border}`, textDecoration: "none", animationDelay: `${i * 0.08}s` }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{
              background: "rgba(255,255,255,0.04)", border: `1px solid ${link.border}`,
            }}>
              <span className="text-lg" style={{ color: link.accent }}>{link.icon}</span>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1 text-sm">{link.label}</h3>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.3)" }}>{link.desc}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Getting started */}
      <div className="rounded-2xl p-6" style={{
        background: "rgba(99,102,241,0.04)",
        border: "1px solid rgba(99,102,241,0.08)",
      }}>
        <p className="text-xs font-mono uppercase tracking-widest mb-5" style={{ color: "rgba(99,102,241,0.5)" }}>
          Getting started
        </p>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {steps.map((step, i) => (
            <div key={step.num} className="flex flex-col gap-2 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono" style={{
                background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc",
              }}>
                {step.num}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.35)" }}>{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}