import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { ErrorBox, Spinner, StatusBadge } from "../../components/ui/UI";
import { matchesApi } from "../../api_services/matches/MatchAPIService";
import { matchPlayersApi } from "../../api_services/match_players/MatchPlayerAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { MatchDto } from "../../models/matches/MatchDto";
import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";

export default function PublicMatchPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [match, setMatch] = useState<MatchDto | null>(null);
  const [players, setPlayers] = useState<MatchPlayerDto[]>([]);
  const [team1Name, setTeam1Name] = useState("");
  const [team2Name, setTeam2Name] = useState("");
  const [usersMap, setUsersMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const matchId = Number(id);
      if (!matchId) { setError("Invalid match ID."); setLoading(false); return; }

      const [matchRes, playersRes] = await Promise.all([
        matchesApi.getById(matchId),
        matchPlayersApi.getByMatchId(matchId),
      ]);

      if (!matchRes.success || !matchRes.data) { setError(matchRes.message); setLoading(false); return; }
      setMatch(matchRes.data);

      const [team1Res, team2Res] = await Promise.all([
        teamsApi.getById(matchRes.data.team1Id),
        teamsApi.getById(matchRes.data.team2Id),
      ]);
      if (team1Res.success && team1Res.data) setTeam1Name(team1Res.data.name);
      if (team2Res.success && team2Res.data) setTeam2Name(team2Res.data.name);

      if (playersRes.success && playersRes.data) {
        setPlayers(playersRes.data);
        const uniqueIds = [...new Set(playersRes.data.map((p) => p.userId))];
        const userResults = await Promise.all(uniqueIds.map((uid) => usersApi.getProfile(uid)));
        const map: Record<number, string> = {};
        userResults.forEach((r) => { if (r.success && r.data) map[r.data.id] = r.data.username; });
        setUsersMap(map);
      }

      setLoading(false);
    };
    void load();
  }, [id]);

  if (loading) return (
    <PublicLayout>
      <div className="flex justify-center py-24"><Spinner /></div>
    </PublicLayout>
  );

  if (error || !match) return (
    <PublicLayout>
      <ErrorBox message={error || "Match not found"} />
    </PublicLayout>
  );

  const isCompleted = match.status === "completed";
  const team1Won = match.winnerId === match.team1Id;
  const team2Won = match.winnerId === match.team2Id;
  const team1Players = players.filter((p) => p.teamId === match.team1Id);
  const team2Players = players.filter((p) => p.teamId === match.team2Id);
  const scoreLeft = match.score?.split(":")[0];
  const scoreRight = match.score?.split(":")[1];

  return (
    <PublicLayout>
      <div className="animate-fade-in">
        {/* Back */}
        <button onClick={() => navigate(-1)}
          className="mb-6 text-xs transition-all flex items-center gap-1"
          style={{ color: "rgba(99,102,241,0.5)" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#a5b4fc"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(99,102,241,0.5)"; }}>
          ← Back
        </button>

        {/* Header */}
        <div className="relative rounded-2xl overflow-hidden mb-8" style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.06))",
          border: "1px solid rgba(99,102,241,0.2)",
        }}>
          <div className="absolute inset-0 pointer-events-none" style={{
            background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(99,102,241,0.12), transparent)",
          }} />
          <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: "linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)",
            backgroundSize: "30px 30px",
          }} />

          <div className="relative p-8">
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>
                Round {match.round}
              </p>
              <StatusBadge status={match.status} />
            </div>

            {/* Scoreboard */}
            <div className="grid grid-cols-3 gap-4 items-center">
              {/* Team 1 */}
              <Link to={`/teams/${match.team1Id}`} className="text-center group">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-3 transition-all group-hover:scale-105" style={{
                  background: team1Won
                    ? "linear-gradient(135deg, rgba(16,185,129,0.3), rgba(16,185,129,0.15))"
                    : "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
                  border: team1Won
                    ? "1px solid rgba(16,185,129,0.4)"
                    : "1px solid rgba(99,102,241,0.3)",
                  boxShadow: team1Won ? "0 0 30px rgba(16,185,129,0.2)" : "0 0 20px rgba(99,102,241,0.15)",
                  color: team1Won ? "#34d399" : "#a5b4fc",
                }}>
                  {(team1Name || "T1").slice(0, 2).toUpperCase()}
                </div>
                <p className="font-bold text-lg transition-colors group-hover:text-indigo-400" style={{
                  color: team1Won ? "#34d399" : "rgba(255,255,255,0.9)",
                }}>
                  {team1Name || `Team #${match.team1Id}`}
                </p>
                {team1Won && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md mt-1 inline-block" style={{
                    background: "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.2)",
                    color: "#34d399",
                  }}>★ Winner</span>
                )}
              </Link>

              {/* Score */}
              <div className="text-center">
                {isCompleted && match.score ? (
                  <div>
                    <div className="flex items-center justify-center gap-3 mb-2">
                      <span className="text-5xl font-bold font-mono" style={{
                        color: team1Won ? "#34d399" : "rgba(255,255,255,0.4)",
                      }}>{scoreLeft}</span>
                      <span className="text-2xl font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>:</span>
                      <span className="text-5xl font-bold font-mono" style={{
                        color: team2Won ? "#34d399" : "rgba(255,255,255,0.4)",
                      }}>{scoreRight}</span>
                    </div>
                    <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.25)" }}>Final score</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-4xl font-bold font-mono mb-2" style={{ color: "rgba(255,255,255,0.15)" }}>VS</p>
                    {match.scheduledAt && (
                      <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.3)" }}>
                        {new Date(match.scheduledAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Team 2 */}
              <Link to={`/teams/${match.team2Id}`} className="text-center group">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-3 transition-all group-hover:scale-105" style={{
                  background: team2Won
                    ? "linear-gradient(135deg, rgba(16,185,129,0.3), rgba(16,185,129,0.15))"
                    : "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
                  border: team2Won
                    ? "1px solid rgba(16,185,129,0.4)"
                    : "1px solid rgba(99,102,241,0.3)",
                  boxShadow: team2Won ? "0 0 30px rgba(16,185,129,0.2)" : "0 0 20px rgba(99,102,241,0.15)",
                  color: team2Won ? "#34d399" : "#a5b4fc",
                }}>
                  {(team2Name || "T2").slice(0, 2).toUpperCase()}
                </div>
                <p className="font-bold text-lg transition-colors group-hover:text-indigo-400" style={{
                  color: team2Won ? "#34d399" : "rgba(255,255,255,0.9)",
                }}>
                  {team2Name || `Team #${match.team2Id}`}
                </p>
                {team2Won && (
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md mt-1 inline-block" style={{
                    background: "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.2)",
                    color: "#34d399",
                  }}>★ Winner</span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Players */}
        {players.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Team 1 players */}
            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
                {team1Name} — Lineup
              </p>
              <div className="flex flex-col gap-2">
                {team1Players.length === 0 ? (
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>No players assigned</p>
                ) : team1Players.map((p, i) => (
                  <div key={p.userId} className="rounded-xl px-4 py-3 flex items-center gap-3 animate-fade-in" style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(99,102,241,0.08)",
                    animationDelay: `${i * 0.06}s`,
                  }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0" style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                    }}>
                      {(p.username || "?")[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{p.username || usersMap[p.userId] || `User #${p.userId}`}</p>
                      {p.performanceNotes && (
                        <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{p.performanceNotes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Team 2 players */}
            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
                {team2Name} — Lineup
              </p>
              <div className="flex flex-col gap-2">
                {team2Players.length === 0 ? (
                  <p className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>No players assigned</p>
                ) : team2Players.map((p, i) => (
                  <div key={p.userId} className="rounded-xl px-4 py-3 flex items-center gap-3 animate-fade-in" style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(99,102,241,0.08)",
                    animationDelay: `${i * 0.06}s`,
                  }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0" style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                    }}>
                      {(p.username || "?")[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">{p.username || usersMap[p.userId] || `User #${p.userId}`}</p>
                      {p.performanceNotes && (
                        <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>{p.performanceNotes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}