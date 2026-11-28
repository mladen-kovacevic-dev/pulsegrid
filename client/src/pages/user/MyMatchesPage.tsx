import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, Spinner, StatusBadge } from "../../components/ui/UI";
import { matchesApi } from "../../api_services/matches/MatchAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import type { MatchDto } from "../../models/matches/MatchDto";

export default function MyMatchesPage() {
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [teamsMap, setTeamsMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await matchesApi.getMe();
      if (!res.success || !res.data) { setError(res.message); setLoading(false); return; }
      setMatches(res.data);

      // Fetch team names
      const teamIds = [...new Set(res.data.flatMap((m) => [m.team1Id, m.team2Id]))];
      const teamResults = await Promise.all(teamIds.map((id) => teamsApi.getById(id)));
      const map: Record<number, string> = {};
      teamResults.forEach((r) => { if (r.success && r.data) map[r.data.id] = r.data.name; });
      setTeamsMap(map);

      setLoading(false);
    };
    void load();
  }, []);

  const getTeamLabel = (teamId: number) => teamsMap[teamId] ?? `Team #${teamId}`;

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="User" title="My Matches" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : matches.length === 0 ? (
        <Empty message="You have not been assigned to matches yet" />
      ) : (
        <div className="flex flex-col gap-3">
          {matches.map((match, i) => (
            <div key={match.id} className="rounded-2xl p-5 animate-fade-in" style={{
              background: match.status === "completed"
                ? "linear-gradient(135deg, rgba(16,185,129,0.04), rgba(255,255,255,0.01))"
                : "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
              border: match.status === "completed"
                ? "1px solid rgba(16,185,129,0.1)"
                : "1px solid rgba(99,102,241,0.08)",
              animationDelay: `${i * 0.06}s`,
            }}>
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>
                      Round {match.round}
                    </span>
                    <StatusBadge status={match.status} />
                    {match.score && (
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded" style={{
                        background: "rgba(16,185,129,0.08)",
                        border: "1px solid rgba(16,185,129,0.15)",
                        color: "#34d399",
                      }}>{match.score}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-semibold text-sm" style={{
                      color: match.winnerId === match.team1Id ? "#34d399" : "rgba(255,255,255,0.8)",
                    }}>
                      {match.winnerId === match.team1Id && "★ "}{getTeamLabel(match.team1Id)}
                    </span>
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>vs</span>
                    <span className="text-white font-semibold text-sm" style={{
                      color: match.winnerId === match.team2Id ? "#34d399" : "rgba(255,255,255,0.8)",
                    }}>
                      {match.winnerId === match.team2Id && "★ "}{getTeamLabel(match.team2Id)}
                    </span>
                  </div>
                  {match.scheduledAt && (
                    <p className="text-xs font-mono mt-1" style={{ color: "rgba(255,255,255,0.2)" }}>
                      {new Date(match.scheduledAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <Link to={`/matches/${match.id}`}
                  className="text-xs px-4 py-2 rounded-lg transition-all shrink-0"
                  style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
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