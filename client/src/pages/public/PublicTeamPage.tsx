import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Empty, ErrorBox, Spinner, StatusBadge } from "../../components/ui/UI";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import { teamMembersApi } from "../../api_services/team_members/TeamMemberAPIService";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { TeamDto } from "../../models/teams/TeamDto";
import type { TeamMemberDto } from "../../models/team_members/TeamMemberDto";
import type { TournamentDto } from "../../models/tournaments/TournamentDto";

type UserInfo = { username: string; avatar: string | null };

export default function PublicTeamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState<TeamDto | null>(null);
  const [members, setMembers] = useState<TeamMemberDto[]>([]);
  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [usersMap, setUsersMap] = useState<Record<number, UserInfo>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const teamId = Number(id);
      if (!teamId) { setError("Invalid team ID."); setLoading(false); return; }
      const [teamRes, membersRes, tournamentsRes] = await Promise.all([
        teamsApi.getById(teamId),
        teamMembersApi.getByTeamId(teamId),
        tournamentsApi.getAll(1, 100),
      ]);
      if (!teamRes.success || !teamRes.data) { setError(teamRes.message); setLoading(false); return; }
      setTeam(teamRes.data);
      if (membersRes.success && membersRes.data) {
        setMembers(membersRes.data);
        const userResults = await Promise.all(membersRes.data.map((m) => usersApi.getProfile(m.userId)));
        const map: Record<number, UserInfo> = {};
        userResults.forEach((r) => { if (r.success && r.data) map[r.data.id] = { username: r.data.username, avatar: r.data.avatar ?? null }; });
        setUsersMap(map);
      }
      if (tournamentsRes.success && tournamentsRes.data) setTournaments(tournamentsRes.data.items);
      setLoading(false);
    };
    void load();
  }, [id]);

  return (
    <PublicLayout>
      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : error || !team ? (
        <ErrorBox message={error || "Team not found"} />
      ) : (
        <div className="animate-fade-in">
          <button onClick={() => navigate(-1)}
            className="mb-6 text-xs transition-all flex items-center gap-1"
            style={{ color: "rgba(99,102,241,0.5)" }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#a5b4fc"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(99,102,241,0.5)"; }}>
            ← Back
          </button>

          <div className="relative rounded-2xl p-8 mb-8 overflow-hidden" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))",
            border: "1px solid rgba(99,102,241,0.2)",
          }}>
            <div className="absolute inset-0 pointer-events-none" style={{
              background: "radial-gradient(ellipse 80% 60% at 100% 0%, rgba(99,102,241,0.15), transparent)",
            }} />
            <div className="absolute inset-0 pointer-events-none" style={{
              background: "radial-gradient(ellipse 60% 50% at 0% 100%, rgba(139,92,246,0.1), transparent)",
            }} />
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{
              backgroundImage: "linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }} />
            <div className="relative flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold shrink-0" style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.4), rgba(139,92,246,0.3))",
                border: "1px solid rgba(99,102,241,0.4)",
                boxShadow: "0 0 30px rgba(99,102,241,0.2)",
                color: "#a5b4fc",
              }}>
                {team.tag.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold gradient-text">{team.name}</h1>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-lg" style={{
                    background: "rgba(99,102,241,0.15)",
                    border: "1px solid rgba(99,102,241,0.3)",
                    color: "#a5b4fc",
                  }}>{team.tag}</span>
                </div>
                <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                  {team.description || "No description"}
                </p>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-xs font-mono px-2 py-0.5 rounded" style={{
                    background: "rgba(99,102,241,0.08)",
                    border: "1px solid rgba(99,102,241,0.15)",
                    color: "rgba(165,180,252,0.6)",
                  }}>
                    {members.length} {members.length === 1 ? "member" : "members"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
                Roster — {members.length}
              </p>
              {members.length === 0 ? (
                <Empty message="No members" />
              ) : (
                <div className="flex flex-col gap-2">
                  {members.map((member, i) => (
                    <div key={`${member.teamId}-${member.userId}-${i}`}
                      className="rounded-xl px-4 py-3 flex items-center justify-between animate-fade-in"
                      style={{
                        background: member.role === "captain"
                          ? "linear-gradient(135deg, rgba(245,158,11,0.06), rgba(255,255,255,0.01))"
                          : "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                        border: member.role === "captain"
                          ? "1px solid rgba(245,158,11,0.12)"
                          : "1px solid rgba(99,102,241,0.08)",
                        animationDelay: `${i * 0.06}s`,
                      }}>
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm overflow-hidden" style={{
                          background: member.role === "captain" ? "rgba(245,158,11,0.15)" : "rgba(99,102,241,0.1)",
                          border: member.role === "captain" ? "1px solid rgba(245,158,11,0.25)" : "1px solid rgba(99,102,241,0.2)",
                          color: member.role === "captain" ? "#fcd34d" : "#a5b4fc",
                        }}>
                          {usersMap[member.userId]?.avatar ? (
                            <img src={usersMap[member.userId].avatar!} alt="avatar" className="w-full h-full object-cover" />
                          ) : (
                            (usersMap[member.userId]?.username ?? "?")[0]?.toUpperCase()
                          )}
                        </div>
                        <span className="text-white text-sm font-medium">
                          {usersMap[member.userId]?.username ?? `User #${member.userId}`}
                        </span>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-lg font-medium" style={
                        member.role === "captain"
                          ? { background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#fcd34d" }
                          : { background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }
                      }>
                        {member.role === "captain" ? "★ Captain" : "Member"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
                Active tournaments
              </p>
              {tournaments.filter((t) => t.status === "ongoing" || t.status === "registration_open").length === 0 ? (
                <Empty message="Not participating in active tournaments" />
              ) : (
                <div className="flex flex-col gap-2">
                  {tournaments.filter((t) => t.status === "ongoing" || t.status === "registration_open").map((t, i) => (
                    <div key={t.id} className="rounded-xl px-4 py-3 card-hover animate-fade-in" style={{
                      background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                      border: "1px solid rgba(99,102,241,0.08)",
                      animationDelay: `${i * 0.06}s`,
                    }}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-white text-sm font-medium">{t.name}</p>
                          <p className="text-xs font-mono mt-0.5" style={{ color: "rgba(99,102,241,0.5)" }}>
                            ◈ {t.gameName || `Game #${t.gameId}`}
                          </p>
                        </div>
                        <StatusBadge status={t.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}