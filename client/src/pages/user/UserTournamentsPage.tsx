import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Empty, ErrorBox, Spinner, StatusBadge } from "../../components/ui/UI";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import type { TournamentDto } from "../../models/tournaments/TournamentDto";

const statuses = ["all", "upcoming", "registration_open", "ongoing", "completed"];

export default function UserTournamentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const gameId = searchParams.get("gameId");
  const gameName = searchParams.get("gameName");

  useEffect(() => {
    const load = async () => {
      const res = await tournamentsApi.getAll(1, 100);
      if (res.success && res.data) setTournaments(res.data.items);
      else setError(res.message);
      setLoading(false);
    };
    void load();
  }, []);

  const filtered = tournaments.filter((t) => {
    if (filter !== "all" && t.status !== filter) return false;
    if (gameId && t.gameId !== Number(gameId)) return false;
    return true;
  });

  const clearGameFilter = () => {
    setSearchParams({});
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.6)" }}>Competition</p>
        <h1 className="text-3xl font-bold gradient-text mb-3">Tournaments</h1>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
          Browse all active and upcoming esports tournaments. Register your team and compete.
        </p>
      </div>

      {/* Game filter badge */}
      {gameId && gameName && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs px-3 py-1.5 rounded-lg flex items-center gap-2" style={{
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.2)",
            color: "#a5b4fc",
          }}>
            ◈ {decodeURIComponent(gameName)}
            <button onClick={clearGameFilter} className="hover:text-white transition-colors ml-1">✕</button>
          </span>
        </div>
      )}

      {/* Status filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className="text-xs px-3 py-1.5 rounded-lg transition-all"
            style={filter === s ? {
              background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))",
              border: "1px solid rgba(99,102,241,0.3)", color: "#a5b4fc",
            } : {
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.35)",
            }}>
            {s === "all" ? "All" : s.replace("_", " ")}
          </button>
        ))}
      </div>

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : filtered.length === 0 ? (
        <Empty message={gameId ? `No tournaments found for ${decodeURIComponent(gameName ?? "")}` : "No tournaments found"} />
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((t, i) => (
            <div key={t.id} className="rounded-2xl p-5 card-hover animate-fade-in"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                border: "1px solid rgba(99,102,241,0.08)",
                animationDelay: `${i * 0.08}s`,
              }}>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <h3 className="text-white font-semibold">{t.name}</h3>
                    <StatusBadge status={t.status} />
                  </div>
                  <div className="flex gap-4 flex-wrap">
                    <span className="text-xs font-mono" style={{ color: "rgba(99,102,241,0.6)" }}>◈ {t.gameName || `Game #${t.gameId}`}</span>
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>{t.format.replace("_", " ")}</span>
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>{t.registeredTeams ?? 0} / {t.maxTeams} teams</span>
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>{new Date(t.startDate).toLocaleDateString()}</span>
                    {Number(t.prizePool) > 0 && (
                      <span className="text-xs font-mono" style={{ color: "rgba(16,185,129,0.7)" }}>${Number(t.prizePool).toLocaleString()} prize</span>
                    )}
                  </div>
                </div>
                <Link to={`/user/tournaments/${t.id}`} className="shrink-0 text-xs px-4 py-2 rounded-lg transition-all"
                  style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc", transition: "all 0.2s ease" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.2)"; e.currentTarget.style.boxShadow = "0 0 15px rgba(99,102,241,0.2)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.1)"; e.currentTarget.style.boxShadow = "none"; }}>
                  View details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}