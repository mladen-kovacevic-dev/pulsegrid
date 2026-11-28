import { useEffect, useState } from "react";
import { Empty, ErrorBox, PageHeader, SuccessBox, Spinner } from "../../components/ui/UI";
import { matchesApi } from "../../api_services/matches/MatchAPIService";
import { matchPlayersApi } from "../../api_services/match_players/MatchPlayerAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import { tournamentRegistrationsApi } from "../../api_services/tournament_registrations/TournamentRegistrationAPIService";
import { BracketRounds } from "../../components/bracket/BracketRounds";
import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";
import type { MatchDto } from "../../models/matches/MatchDto";
import type { TeamDto } from "../../models/teams/TeamDto";
import type { TournamentDto } from "../../models/tournaments/TournamentDto";

export default function MatchesPage() {
  const [teams, setTeams] = useState<TeamDto[]>([]);
  const [registeredTeams, setRegisteredTeams] = useState<TeamDto[]>([]);
  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [tournamentId, setTournamentId] = useState("");
  const [team1Id, setTeam1Id] = useState("");
  const [team2Id, setTeam2Id] = useState("");
  const [round, setRound] = useState("1");
  const [scheduledAt, setScheduledAt] = useState("");
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [playersByMatchId, setPlayersByMatchId] = useState<Record<number, MatchPlayerDto[]>>({});
  const [isGenerating, setIsGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resultMatchId, setResultMatchId] = useState("");
  const [resultScore, setResultScore] = useState("");
  const [filterRound, setFilterRound] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterTeam, setFilterTeam] = useState("");

  useEffect(() => {
    const load = async () => {
      const [teamsRes, tournamentsRes] = await Promise.all([
        teamsApi.getAll(1, 100),
        tournamentsApi.getAll(1, 100),
      ]);
      if (teamsRes.success && teamsRes.data) setTeams(teamsRes.data.items);
      if (tournamentsRes.success && tournamentsRes.data) setTournaments(tournamentsRes.data.items);
      setLoading(false);
    };
    void load();
  }, []);

  useEffect(() => {
    const loadMatches = async () => {
      if (!tournamentId) { setMatches([]); setRegisteredTeams([]); return; }

      const [matchesRes, regRes] = await Promise.all([
        matchesApi.getByTournamentId(Number(tournamentId)),
        tournamentRegistrationsApi.getByTournamentId(Number(tournamentId)),
      ]);

      if (matchesRes.success && matchesRes.data) {
        setMatches(matchesRes.data);
        const playerResults = await Promise.all(matchesRes.data.map((match) => matchPlayersApi.getByMatchId(match.id)));
        const map: Record<number, MatchPlayerDto[]> = {};
        playerResults.forEach((playersRes, index) => {
          if (playersRes.success && playersRes.data) map[matchesRes.data![index].id] = playersRes.data;
        });
        setPlayersByMatchId(map);
      }

      if (regRes.success && regRes.data) {
        const registeredTeamIds = new Set(regRes.data.map((r) => r.teamId));
        setRegisteredTeams(teams.filter((t) => registeredTeamIds.has(t.id)));
      }

      setTeam1Id(""); setTeam2Id("");
    };
    void loadMatches();
  }, [tournamentId, teams]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(""); setSuccess("");
    if (!tournamentId || !team1Id || !team2Id || team1Id === team2Id) {
      setError("Choose a tournament and two different teams.");
      return;
    }
    const res = await matchesApi.create({
      tournamentId: Number(tournamentId), team1Id: Number(team1Id),
      team2Id: Number(team2Id), round: Number(round),
      scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
    });
    if (!res.success) { setError(res.message); return; }
    setSuccess("Match created.");
    if (res.data) setMatches((current) => [...current, res.data!].sort((a, b) => a.round - b.round || a.id - b.id));
    setTeam1Id(""); setTeam2Id(""); setRound("1"); setScheduledAt("");
  };

  const generateBracket = async () => {
    if (!tournamentId) { setError("Choose a tournament first."); return; }
    setError(""); setSuccess(""); setIsGenerating(true);
    const res = await tournamentsApi.generateBracket(Number(tournamentId));
    setIsGenerating(false);
    if (!res.success) { setError(res.message); return; }
    setMatches(res.data ?? []);
    setSuccess("Bracket generated successfully.");
  };

  const submitResult = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(""); setSuccess("");
    if (!resultMatchId || !resultScore.trim()) { setError("Select a match and enter a result."); return; }
    const parts = resultScore.trim().split(":");
    if (parts.length !== 2) { setError("Result must be in X:Y format (e.g. 2:1)."); return; }
    const x = parseInt(parts[0], 10);
    const y = parseInt(parts[1], 10);
    if (isNaN(x) || isNaN(y) || x < 0 || y < 0) { setError("Result must contain non-negative numbers."); return; }
    if (x === y) { setError("Draws are not allowed — a winner must be determined."); return; }
    const match = matches.find((m) => m.id === Number(resultMatchId));
    if (!match) { setError("Match not found."); return; }
    const winnerId = x > y ? match.team1Id : match.team2Id;
    const res = await matchesApi.updateResult(Number(resultMatchId), { score: resultScore.trim(), winnerId });
    if (!res.success) { setError(res.message); return; }
    setSuccess("Result submitted successfully.");
    setMatches((current) => current.map((m) =>
      m.id === Number(resultMatchId) ? { ...m, score: resultScore.trim(), winnerId, status: "completed" as const } : m
    ));
    setResultMatchId(""); setResultScore("");
  };

  const teamLabel = (teamId: number) => teams.find((team) => team.id === teamId)?.name ?? `Team #${teamId}`;

  const filteredMatches = matches.filter((m) => {
    if (filterRound && m.round !== Number(filterRound)) return false;
    if (filterStatus && m.status !== filterStatus) return false;
    if (filterTeam && m.team1Id !== Number(filterTeam) && m.team2Id !== Number(filterTeam)) return false;
    return true;
  });

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Admin" title="Matches" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      {teams.length < 2 || tournaments.length === 0 ? (
        <Empty message="Create at least one tournament and two teams first" />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Tournament select + bracket */}
          <div className="rounded-2xl p-5" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
            border: "1px solid rgba(99,102,241,0.12)",
          }}>
            <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
              Bracket
            </p>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 mb-5">
              <Field label="Tournament">
                <select value={tournamentId} onChange={(e) => setTournamentId(e.target.value)} className={inputClass} style={inputStyle}>
                  <option value="">Select tournament</option>
                  {tournaments.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </Field>
              <div className="flex items-end">
                <button type="button" onClick={generateBracket} disabled={!tournamentId || isGenerating}
                  className="w-full rounded-xl px-5 py-3 text-sm font-medium text-white transition-all disabled:opacity-50"
                  style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.2)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.1)"; }}>
                  {isGenerating ? "Generating..." : "Generate bracket"}
                </button>
              </div>
            </div>

            {matches.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                <select value={filterRound} onChange={(e) => setFilterRound(e.target.value)} className={inputClass} style={inputStyle}>
                  <option value="">All rounds</option>
                  {[...new Set(matches.map((m) => m.round))].sort((a, b) => a - b).map((r) => (
                    <option key={r} value={r}>Round {r}</option>
                  ))}
                </select>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={inputClass} style={inputStyle}>
                  <option value="">All statuses</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </select>
                <select value={filterTeam} onChange={(e) => setFilterTeam(e.target.value)} className={inputClass} style={inputStyle}>
                  <option value="">All teams</option>
                  {registeredTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            )}

            {matches.length === 0 ? (
              <Empty message="No matches for selected tournament" />
            ) : filteredMatches.length === 0 ? (
              <Empty message="No matches match the filter" />
            ) : (
              <BracketRounds
                matches={filteredMatches}
                getTeamLabel={teamLabel}
                playersByMatchId={playersByMatchId}
                format={tournaments.find((t) => t.id === Number(tournamentId))?.format}
              />
            )}
          </div>

          {/* Submit result */}
          {matches.length > 0 && (
            <div className="rounded-2xl p-5" style={{
              background: "linear-gradient(135deg, rgba(16,185,129,0.04), rgba(255,255,255,0.01))",
              border: "1px solid rgba(16,185,129,0.1)",
            }}>
              <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(16,185,129,0.5)" }}>
                Submit result
              </p>
              <form onSubmit={submitResult} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Match">
                  <select value={resultMatchId} onChange={(e) => setResultMatchId(e.target.value)} className={inputClass} style={inputStyle}>
                    <option value="">Select match</option>
                    {matches.filter((m) => m.status !== "completed").map((m) => (
                      <option key={m.id} value={m.id}>R{m.round}: {teamLabel(m.team1Id)} vs {teamLabel(m.team2Id)}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Score (e.g. 2:1)">
                  <input value={resultScore} onChange={(e) => setResultScore(e.target.value)} placeholder="2:1" className={inputClass} style={inputStyle} />
                </Field>
                <div className="md:col-span-2 flex justify-end">
                  <button type="submit" className="rounded-xl px-6 py-3 text-sm font-medium text-white transition-all"
                    style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}
                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 20px rgba(99,102,241,0.3)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}>
                    Submit result →
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Create match */}
          <div className="rounded-2xl p-5" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
            border: "1px solid rgba(99,102,241,0.08)",
          }}>
            <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
              Create match manually
            </p>
            {!tournamentId ? (
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>Select a tournament first to see registered teams.</p>
            ) : registeredTeams.length < 2 ? (
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>At least 2 registered teams are required to create a match.</p>
            ) : (
              <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Round">
                  <input type="number" min="1" value={round} onChange={(e) => setRound(e.target.value)} className={inputClass} style={inputStyle} />
                </Field>
                <Field label="Scheduled at">
                  <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className={inputClass} style={inputStyle} />
                </Field>
                <Field label="Team 1">
                  <select value={team1Id} onChange={(e) => setTeam1Id(e.target.value)} className={inputClass} style={inputStyle}>
                    <option value="">Select team</option>
                    {registeredTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </Field>
                <Field label="Team 2">
                  <select value={team2Id} onChange={(e) => setTeam2Id(e.target.value)} className={inputClass} style={inputStyle}>
                    <option value="">Select team</option>
                    {registeredTeams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </Field>
                <div className="md:col-span-2 flex justify-end">
                  <button type="submit" className="rounded-xl px-6 py-3 text-sm font-medium text-white transition-all"
                    style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.2)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.1)"; }}>
                    + Create match
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const inputClass = "w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all [&>option]:bg-[#0d0e1a] [&>option]:text-white";
const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label>
      <span className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>{label}</span>
      {children}
    </label>
  );
}