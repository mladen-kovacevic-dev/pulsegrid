import { StatusBadge } from "../ui/UI";
import type { MatchPlayerDto } from "../../models/match_players/MatchPlayerDto";
import type { MatchDto } from "../../models/matches/MatchDto";
import { Link } from "react-router-dom";

type BracketRoundsProps = {
  matches: MatchDto[];
  format?: string;
  getTeamLabel?: (teamId: number) => string;
  playersByMatchId?: Record<number, MatchPlayerDto[]>;
};

export function BracketRounds({ matches, format = "single_elimination", getTeamLabel = (teamId) => `Team #${teamId}`, playersByMatchId = {} }: BracketRoundsProps) {
  const rounds = [...new Set(matches.map((match) => match.round))].sort((a, b) => a - b);

  const getRoundName = (round: number, roundIndex: number): string => {
    if (format === "round_robin") {
      return `Round ${round}`;
    }
    const remaining = rounds.length - roundIndex;
    if (remaining === 1) return "Final";
    if (remaining === 2) return "Semifinal";
    if (remaining === 3) return "Quarterfinal";
    return `Round ${round}`;
  };

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-3 min-w-max items-start">
        {rounds.map((round, roundIndex) => {
          const roundMatches = matches.filter((match) => match.round === round);
          const isLast = roundIndex === rounds.length - 1;

          return (
            <div key={round} className="flex items-start gap-3">
              <div className="min-w-[220px] max-w-[240px]">
                {/* Round header */}
                <div className="flex items-center justify-between mb-3 px-1">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.6)" }}>
                      {getRoundName(round, roundIndex)}
                    </p>
                    <p className="text-[10px] font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
                      {roundMatches.length} {roundMatches.length === 1 ? "match" : "matches"}
                    </p>
                  </div>
                  {isLast && format !== "round_robin" && (
                    <span className="text-xs px-2 py-0.5 rounded-md font-mono" style={{
                      background: "rgba(245,158,11,0.1)",
                      border: "1px solid rgba(245,158,11,0.2)",
                      color: "#fcd34d",
                    }}>⚑ Final</span>
                  )}
                  {format === "round_robin" && (
                    <span className="text-xs px-2 py-0.5 rounded-md font-mono" style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                      color: "#a5b4fc",
                    }}>◈ RR</span>
                  )}
                </div>

                {/* Matches */}
                <div className="flex flex-col gap-2">
                  {roundMatches.map((match) => {
                    const isCompleted = match.status === "completed";
                    return (
                      <article key={match.id} className="rounded-xl overflow-hidden animate-fade-in" style={{
                        border: isCompleted
                          ? "1px solid rgba(16,185,129,0.15)"
                          : "1px solid rgba(99,102,241,0.1)",
                        background: isCompleted
                          ? "linear-gradient(135deg, rgba(16,185,129,0.04), rgba(255,255,255,0.01))"
                          : "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                      }}>
                        {/* Teams */}
                        <div className="p-2 flex flex-col gap-1">
                          <TeamLine
                            label={getTeamLabel(match.team1Id)}
                            isWinner={match.winnerId === match.team1Id}
                            isLoser={isCompleted && match.winnerId !== match.team1Id}
                            score={match.score?.split(":")[0]}
                            teamId={match.team1Id}
                          />
                          <div className="flex items-center gap-1 px-1">
                            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.05)" }} />
                            <span className="text-[10px] font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>vs</span>
                            <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.05)" }} />
                          </div>
                          <TeamLine
                            label={getTeamLabel(match.team2Id)}
                            isWinner={match.winnerId === match.team2Id}
                            isLoser={isCompleted && match.winnerId !== match.team2Id}
                            score={match.score?.split(":")[1]}
                            teamId={match.team2Id}
                          />
                        </div>

                        {/* Footer */}
                        <Link to={`/matches/${match.id}`} className="px-3 py-2 flex items-center justify-between gap-2 transition-opacity hover:opacity-80" style={{
                          borderTop: "1px solid rgba(255,255,255,0.04)",
                          background: "rgba(0,0,0,0.1)",
                        }}>
                          <StatusBadge status={match.status} />
                          {match.score ? (
                            <span className="text-xs font-mono font-bold" style={{ color: "rgba(255,255,255,0.5)" }}>
                              {match.score}
                            </span>
                          ) : (
                            <span className="text-xs font-mono" style={{ color: "rgba(99,102,241,0.4)" }}>Details →</span>
                          )}
                        </Link>

                        {/* Roster */}
                        {playersByMatchId[match.id]?.length > 0 && (
                          <div className="px-3 py-2" style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                            <p className="text-[10px] font-mono uppercase tracking-widest mb-1.5" style={{ color: "rgba(99,102,241,0.4)" }}>Roster</p>
                            <div className="flex flex-col gap-0.5">
                              {playersByMatchId[match.id].map((player) => (
                                <p key={`${player.matchId}-${player.userId}`} className="truncate text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                                  {player.username || `User #${player.userId}`}
                                  <span className="ml-1" style={{ color: "rgba(99,102,241,0.5)" }}>· {getTeamLabel(player.teamId)}</span>
                                </p>
                              ))}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* Connector arrow between rounds */}
              {roundIndex < rounds.length - 1 && (
                <div className="flex items-center justify-center self-center" style={{ minWidth: "20px" }}>
                  <span className="text-base" style={{ color: "rgba(99,102,241,0.4)" }}>→</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TeamLine({ label, isWinner, isLoser, score, teamId }: {
  label: string;
  isWinner: boolean;
  isLoser: boolean;
  score?: string;
  teamId?: number;
}) {
  const content = (
    <div className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2" style={{
      background: isWinner
        ? "rgba(16,185,129,0.12)"
        : isLoser
          ? "rgba(0,0,0,0.15)"
          : "rgba(99,102,241,0.06)",
      border: isWinner
        ? "1px solid rgba(16,185,129,0.2)"
        : "1px solid transparent",
    }}>
      <div className="flex items-center gap-2 min-w-0">
        {isWinner && <span className="text-xs shrink-0" style={{ color: "#34d399" }}>★</span>}
        <span className="truncate text-sm font-medium" style={{
          color: isWinner ? "#34d399" : isLoser ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.8)",
        }}>
          {label}
        </span>
      </div>
      {score !== undefined && (
        <span className="text-sm font-bold font-mono shrink-0" style={{
          color: isWinner ? "#34d399" : isLoser ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.5)",
        }}>
          {score}
        </span>
      )}
    </div>
  );

  if (teamId) {
    return (
      <Link to={`/teams/${teamId}`} className="block hover:opacity-80 transition-opacity">
        {content}
      </Link>
    );
  }
  return content;
}