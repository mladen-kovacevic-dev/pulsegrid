import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Empty, ErrorBox, PageHeader, Spinner, StatCard, StatusBadge, SuccessBox } from "../../components/ui/UI";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import type { TournamentDto } from "../../models/tournaments/TournamentDto";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { watchlistApi } from "../../api_services/watchlist/WatchlistAPIService";
import { matchesApi } from "../../api_services/matches/MatchAPIService";
import type { MatchDto } from "../../models/matches/MatchDto";
import { BracketRounds } from "../../components/bracket/BracketRounds";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import { tournamentRegistrationsApi } from "../../api_services/tournament_registrations/TournamentRegistrationAPIService";
import { matchPlayersApi } from "../../api_services/match_players/MatchPlayerAPIService";
import type { TeamDto } from "../../models/teams/TeamDto";
import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";

export default function PublicTournamentDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [tournament, setTournament] = useState<TournamentDto | null>(null);
  const [matches, setMatches] = useState<MatchDto[]>([]);
  const [playersByMatchId, setPlayersByMatchId] = useState<Record<number, MatchPlayerDto[]>>({});
  const [myTeams, setMyTeams] = useState<TeamDto[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [teamsMap, setTeamsMap] = useState<Record<number, string>>({});

  useEffect(() => {
    const load = async () => {
      const tournamentId = Number(id);
      if (!Number.isInteger(tournamentId)) {
        setError("Invalid tournament id");
        setLoading(false);
        return;
      }

      const res = await tournamentsApi.getById(tournamentId);
      if (res.success && res.data) {
        setTournament(res.data);
        const matchesRes = await matchesApi.getByTournamentId(tournamentId);
        if (matchesRes.success && matchesRes.data) {
          setMatches(matchesRes.data);
          const playerResults = await Promise.all(matchesRes.data.map((match) => matchPlayersApi.getByMatchId(match.id)));
          const map: Record<number, MatchPlayerDto[]> = {};
          playerResults.forEach((playersRes, index) => {
            if (playersRes.success && playersRes.data) map[matchesRes.data![index].id] = playersRes.data;
          });
          setPlayersByMatchId(map);
          const teamIds = [...new Set(matchesRes.data.flatMap((m) => [m.team1Id, m.team2Id]))];
          const teamResults = await Promise.all(teamIds.map((tid) => teamsApi.getById(tid)));
          const tMap: Record<number, string> = {};
          teamResults.forEach((r) => { if (r.success && r.data) tMap[r.data.id] = r.data.name; });
          setTeamsMap(tMap);
        }

        if (isAuthenticated && user?.role === "user") {
          const teamsRes = await teamsApi.getAll(1, 100);
          if (teamsRes.success && teamsRes.data) setMyTeams(teamsRes.data.items);
        }
      } else {
        setError(res.message);
      }
      setLoading(false);
    };
    void load();
  }, [id]);

  const registerTeam = async () => {
    if (!tournament || !selectedTeamId) {
      setError("Choose a team first.");
      return;
    }

    setError("");
    setSuccess("");
    const res = await tournamentRegistrationsApi.register(tournament.id, Number(selectedTeamId));
    if (!res.success) {
      setError(res.message);
      return;
    }

    setSuccess("Team registration submitted.");
    setTournament((current) => current ? { ...current, registeredTeams: (current.registeredTeams ?? 0) + 1 } : current);
  };

  return (
    <PublicLayout>
      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : error || !tournament ? (
        <ErrorBox message={error || "Tournament not found"} />
      ) : (
        <>
          <PageHeader
            eyebrow="Tournament"
            title={tournament.name}
            action={<StatusBadge status={tournament.status} />}
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <StatCard label="Format" value={tournament.format} />
            <StatCard label="Teams" value={`${tournament.registeredTeams ?? 0} / ${tournament.maxTeams}`} />
            <StatCard label="Prize pool" value={Number(tournament.prizePool).toLocaleString()} />
            <StatCard label="Game" value={tournament.gameName || `Game #${tournament.gameId}`} />
          </div>

          <div className="bg-white/2 border border-white/6 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-white/25 uppercase tracking-widest mb-1">Registration deadline</p>
              <p className="text-white/70">{new Date(tournament.registrationDeadline).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-white/25 uppercase tracking-widest mb-1">Start date</p>
              <p className="text-white/70">{new Date(tournament.startDate).toLocaleString()}</p>
            </div>
          </div>

          <div className="mt-8">
            <PageHeader eyebrow="Bracket" title="Matches" />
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

          {success && <div className="mt-6"><SuccessBox message={success} /></div>}

          <div className="mt-6 flex flex-wrap gap-3">
            {isAuthenticated && user?.role === "user" ? (
              <>
                <button
                  onClick={async () => {
                    setError("");
                    setSuccess("");
                    const res = await watchlistApi.add(tournament.id);
                    if (res.success) setSuccess("Tournament added to watchlist.");
                    else setError(res.message);
                  }}
                  className="rounded-xl border border-white/10 bg-white/8 text-white text-sm px-4 py-3 hover:bg-white/12 transition-colors"
                >
                  Add to watchlist
                </button>

                <select value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)} className="rounded-xl bg-white/10 border border-white/10 px-4 py-3 text-sm text-white outline-none [&>option]:bg-[#1a1a1a]">
                  <option value="">Choose team</option>
                  {myTeams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
                </select>

                <button
                  onClick={registerTeam}
                  className="rounded-xl border border-emerald-300/20 bg-emerald-400/12 text-emerald-100 text-sm px-4 py-3 hover:bg-emerald-400/18 transition-colors"
                >
                  Register team
                </button>
              </>
            ) : (
              <Link to="/login" className="rounded-xl border border-white/10 bg-white/8 text-white text-sm px-4 py-3 hover:bg-white/12 transition-colors">
                Login to join or watch
              </Link>
            )}
          </div>
        </>
      )}
    </PublicLayout>
  );
}
