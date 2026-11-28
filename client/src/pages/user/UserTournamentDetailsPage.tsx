import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, Spinner, StatCard, StatusBadge, SuccessBox } from "../../components/ui/UI";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import type { TournamentDto } from "../../models/tournaments/TournamentDto";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { watchlistApi } from "../../api_services/watchlist/WatchlistAPIService";
import { matchesApi } from "../../api_services/matches/MatchAPIService";
import type { MatchDto } from "../../models/matches/MatchDto";
import { BracketRounds } from "../../components/bracket/BracketRounds";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import { teamMembersApi } from "../../api_services/team_members/TeamMemberAPIService";
import { tournamentRegistrationsApi } from "../../api_services/tournament_registrations/TournamentRegistrationAPIService";
import { matchPlayersApi } from "../../api_services/match_players/MatchPlayerAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { TeamDto } from "../../models/teams/TeamDto";
import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";
import type { TeamMemberDto } from "../../models/team_members/TeamMemberDto";

export default function UserTournamentDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [tournament, setTournament] = useState<TournamentDto | null>(null);
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [playersByMatchId, setPlayersByMatchId] = useState<Record<number, MatchPlayerDto[]>>({});
  const [myTeams, setMyTeams] = useState<TeamDto[]>([]);
  const [captainTeamIds, setCaptainTeamIds] = useState<Set<number>>(new Set());
  const [teamMembersByTeamId, setTeamMembersByTeamId] = useState<Record<number, TeamMemberDto[]>>({});
  const [memberUsernameMap, setMemberUsernameMap] = useState<Record<number, string>>({});
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [isWatched, setIsWatched] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [lineupError, setLineupError] = useState("");
  const [lineupSuccess, setLineupSuccess] = useState("");
  const [teamsMap, setTeamsMap] = useState<Record<number, string>>({});

  useEffect(() => {
    const load = async () => {
      const tournamentId = Number(id);
      if (!Number.isInteger(tournamentId)) { setError("Invalid tournament id"); setLoading(false); return; }
      const res = await tournamentsApi.getById(tournamentId);
      if (res.success && res.data) {
        setTournament(res.data);
        const matchesRes = await matchesApi.getByTournamentId(tournamentId);
        if (matchesRes.success && matchesRes.data) {
          setMatches(matchesRes.data);
          const teamIds = [...new Set(matchesRes.data.flatMap((m) => [m.team1Id, m.team2Id]))];
          const teamResults = await Promise.all(teamIds.map((tid) => teamsApi.getById(tid)));
          const tMap: Record<number, string> = {};
          teamResults.forEach((r) => { if (r.success && r.data) tMap[r.data.id] = r.data.name; });
          setTeamsMap(tMap);
          const playerResults = await Promise.all(matchesRes.data.map((match) => matchPlayersApi.getByMatchId(match.id)));
          const map: Record<number, MatchPlayerDto[]> = {};
          playerResults.forEach((playersRes, index) => {
            if (playersRes.success && playersRes.data) map[matchesRes.data![index].id] = playersRes.data;
          });
          setPlayersByMatchId(map);
        }
        if (isAuthenticated && user?.role === "user") {
          const [teamsRes, watchlistRes] = await Promise.all([
            teamsApi.getAll(1, 100),
            watchlistApi.getMine(),
          ]);

          if (watchlistRes.success && watchlistRes.data) {
            setIsWatched(watchlistRes.data.some((w) => w.tournamentId === tournamentId));
          }

          if (teamsRes.success && teamsRes.data) {
            const teamItems = teamsRes.data.items;
            setMyTeams(teamItems);
            const memberResults = await Promise.all(teamItems.map((t) => teamMembersApi.getByTeamId(t.id)));
            const captainIds = new Set<number>();
            const membersMap: Record<number, TeamMemberDto[]> = {};
            memberResults.forEach((r, i) => {
              if (r.success && r.data) {
                membersMap[teamItems[i].id] = r.data;
                const member = r.data.find((m) => m.userId === user.id);
                if (member?.role === "captain") captainIds.add(teamItems[i].id);
              }
            });
            setCaptainTeamIds(captainIds);
            setTeamMembersByTeamId(membersMap);

            const allMemberIds = Object.values(membersMap).flat().map((m) => m.userId);
            const uniqueIds = [...new Set(allMemberIds)];
            const userResults = await Promise.all(uniqueIds.map((uid) => usersApi.getProfile(uid)));
            const uMap: Record<number, string> = {};
            userResults.forEach((r) => { if (r.success && r.data) uMap[r.data.id] = r.data.username; });
            setMemberUsernameMap(uMap);
          }
        }
      } else {
        setError(res.message);
      }
      setLoading(false);
    };
    void load();
  }, [id]);

  const registerTeam = async () => {
    if (!tournament || !selectedTeamId) { setError("Please select a team first."); return; }
    setError(""); setSuccess("");
    const res = await tournamentRegistrationsApi.register(tournament.id, Number(selectedTeamId));
    if (!res.success) { setError(res.message); return; }
    setSuccess("Team registration submitted successfully.");
    setTournament((current) => current ? { ...current, registeredTeams: (current.registeredTeams ?? 0) + 1 } : current);
  };

  const addPlayerToMatch = async (matchId: number, userId: number, teamId: number) => {
    setLineupError(""); setLineupSuccess("");
    const res = await matchPlayersApi.add(matchId, { userId, teamId, performanceNotes: null });
    if (!res.success) { setLineupError(res.message); return; }
    setLineupSuccess("Player added to match lineup.");
    setPlayersByMatchId((prev) => ({
      ...prev,
      [matchId]: [...(prev[matchId] ?? []), res.data!],
    }));
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;
  if (!tournament) return <ErrorBox message={error || "Tournament not found"} />;

  const captainTeams = myTeams.filter((t) => captainTeamIds.has(t.id));
  const myMatchIds = matches.filter((m) =>
    captainTeams.some((t) => t.id === m.team1Id || t.id === m.team2Id)
  );

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Tournament" title={tournament.name} action={<StatusBadge status={tournament.status} />} />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Format" value={tournament.format.replace("_", " ")} />
        <StatCard label="Teams" value={`${tournament.registeredTeams ?? 0} / ${tournament.maxTeams}`} />
        <StatCard label="Prize pool" value={`$${Number(tournament.prizePool).toLocaleString()}`} />
        <StatCard label="Game" value={tournament.gameName || `Game #${tournament.gameId}`} />
      </div>

      <div className="rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-6" style={{
        background: "rgba(99,102,241,0.04)",
        border: "1px solid rgba(99,102,241,0.08)",
      }}>
        <div>
          <p className="text-xs uppercase tracking-widest mb-1 font-mono" style={{ color: "rgba(99,102,241,0.5)" }}>Registration deadline</p>
          <p className="text-white/70">{new Date(tournament.registrationDeadline).toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest mb-1 font-mono" style={{ color: "rgba(99,102,241,0.5)" }}>Start date</p>
          <p className="text-white/70">{new Date(tournament.startDate).toLocaleString()}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mb-8">
        <div className="flex flex-wrap gap-3 mb-3">
          {isAuthenticated && user?.role === "user" ? (
            <>
              <button
                onClick={async () => {
                  setError(""); setSuccess("");
                  if (isWatched) {
                    const res = await watchlistApi.remove(tournament.id);
                    if (res.success) { setSuccess("Tournament removed from watchlist."); setIsWatched(false); }
                    else setError(res.message);
                  } else {
                    const res = await watchlistApi.add(tournament.id);
                    if (res.success) { setSuccess("Tournament added to watchlist."); setIsWatched(true); }
                    else setError(res.message);
                  }
                }}
                className="rounded-xl text-sm px-4 py-2.5 transition-all"
                style={{
                  background: isWatched ? "rgba(239,68,68,0.08)" : "rgba(99,102,241,0.08)",
                  border: isWatched ? "1px solid rgba(239,68,68,0.15)" : "1px solid rgba(99,102,241,0.15)",
                  color: isWatched ? "#fca5a5" : "#a5b4fc",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = isWatched ? "rgba(239,68,68,0.15)" : "rgba(99,102,241,0.15)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = isWatched ? "rgba(239,68,68,0.08)" : "rgba(99,102,241,0.08)"; }}
              >
                {isWatched ? "− Remove from watchlist" : "+ Add to watchlist"}
              </button>
              {captainTeams.length > 0 ? (
                <>
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="rounded-xl px-4 py-2.5 text-sm text-white outline-none [&>option]:bg-[#0d0e1a]"
                    style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)" }}
                  >
                    <option value="">Choose team to register</option>
                    {captainTeams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                  </select>
                  <button
                    onClick={registerTeam}
                    className="rounded-xl text-sm px-4 py-2.5 font-medium transition-all"
                    style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.2)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.1)"; }}
                  >
                    Register team →
                  </button>
                </>
              ) : (
                <span className="rounded-xl text-sm px-4 py-2.5" style={{ color: "rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
                  You are not a captain of team
                </span>
              )}
            </>
          ) : (
            <Link to="/login" className="rounded-xl text-sm px-4 py-2.5 transition-all"
              style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}>
              Login to join or watch
            </Link>
          )}
        </div>
        {error && <div className="mt-2 animate-fade-in"><ErrorBox message={error} /></div>}
        {success && <div className="mt-2 animate-fade-in"><SuccessBox message={success} /></div>}
      </div>

      {/* Bracket */}
      <div className="mb-8">
        <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>Bracket</p>
        {matches.length === 0 ? (
          <Empty message="No matches scheduled yet" />
        ) : (
          <BracketRounds
            matches={matches}
            playersByMatchId={playersByMatchId}
            getTeamLabel={(teamId) => teamsMap[teamId] ?? `Team #${teamId}`}
            format={tournament.format}
          />
        )}
      </div>

      {/* Lineup management */}
      {isAuthenticated && user?.role === "user" && captainTeams.length > 0 && myMatchIds.length > 0 && (
        <div className="rounded-2xl p-5" style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
          border: "1px solid rgba(99,102,241,0.12)",
        }}>
          <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
            My lineup
          </p>
          {lineupError && <div className="mb-3"><ErrorBox message={lineupError} /></div>}
          {lineupSuccess && <div className="mb-3"><SuccessBox message={lineupSuccess} /></div>}

          <div className="flex flex-col gap-4">
            {myMatchIds.flatMap((match) => {
              const teamsInMatch = captainTeams.filter((t) => t.id === match.team1Id || t.id === match.team2Id);
              return teamsInMatch.map((myTeam) => {
                const teamMembers = teamMembersByTeamId[myTeam.id] ?? [];
                const addedPlayerIds = new Set((playersByMatchId[match.id] ?? []).filter((p) => p.teamId === myTeam.id).map((p) => p.userId));
                const availableMembers = teamMembers.filter((m) => !addedPlayerIds.has(m.userId));
                return (
                  <div key={`${match.id}-${myTeam.id}`} className="rounded-xl p-4" style={{
                    background: "rgba(99,102,241,0.04)",
                    border: "1px solid rgba(99,102,241,0.08)",
                  }}>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium text-white">
                        Round {match.round} — <span style={{ color: "#a5b4fc" }}>{myTeam.name}</span>
                      </p>
                      <StatusBadge status={match.status} />
                    </div>
                    {(playersByMatchId[match.id] ?? []).filter((p) => p.teamId === myTeam.id).length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.4)" }}>In lineup</p>
                        <div className="flex flex-wrap gap-2">
                          {(playersByMatchId[match.id] ?? []).filter((p) => p.teamId === myTeam.id).map((p) => (
                            <span key={p.userId} className="text-xs px-2.5 py-1 rounded-lg" style={{
                              background: "rgba(16,185,129,0.08)",
                              border: "1px solid rgba(16,185,129,0.15)",
                              color: "#34d399",
                            }}>
                              ✓ {p.username || memberUsernameMap[p.userId] || `User #${p.userId}`}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {availableMembers.length > 0 ? (
                      <div>
                        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.4)" }}>Add to lineup</p>
                        <div className="flex flex-wrap gap-2">
                          {availableMembers.map((member) => (
                            <button key={member.userId}
                              onClick={() => addPlayerToMatch(match.id, member.userId, myTeam.id)}
                              className="text-xs px-3 py-1.5 rounded-lg transition-all"
                              style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                            >
                              + {memberUsernameMap[member.userId] ?? `User #${member.userId}`}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>All team members are in the lineup.</p>
                    )}
                  </div>
                );
              });
            })}
          </div>
        </div>
      )}
    </div>
  );
}