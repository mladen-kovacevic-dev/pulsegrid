import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, SuccessBox, Spinner, StatusBadge } from "../../components/ui/UI";
import { tournamentRegistrationsApi } from "../../api_services/tournament_registrations/TournamentRegistrationAPIService";
import type { TournamentRegistrationDto } from "../../api_services/tournament_registrations/ITournamentRegistrationAPIService";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";

export default function TournamentRegistrationsPage() {
  const { tournamentId } = useParams<{ tournamentId: string }>();
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState<TournamentRegistrationDto[]>([]);
  const [teamsMap, setTeamsMap] = useState<Record<number, string>>({});
  const [seedByTeam, setSeedByTeam] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [tournamentName, setTournamentName] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!tournamentId) return;
      const [regRes, tournamentRes] = await Promise.all([
        tournamentRegistrationsApi.getByTournamentId(Number(tournamentId)),
        tournamentsApi.getById(Number(tournamentId)),
      ]);
      if (!regRes.success || !regRes.data) { setError(regRes.message); return; }
      setRegistrations(regRes.data);
      if (tournamentRes.success && tournamentRes.data) setTournamentName(tournamentRes.data.name);

      const teamIds = [...new Set(regRes.data.map((r) => r.teamId))];
      const teamResults = await Promise.all(teamIds.map((id) => teamsApi.getById(id)));
      const map: Record<number, string> = {};
      teamResults.forEach((r) => { if (r.success && r.data) map[r.data.id] = r.data.name; });
      setTeamsMap(map);

      setLoading(false);
    };
    void load();
  }, [tournamentId]);

  const handleConfirm = async (teamId: number) => {
    setError(""); setSuccess("");
    const seed = seedByTeam[teamId] ? Number(seedByTeam[teamId]) : null;

    if (seed !== null) {
      const duplicate = registrations.find((r) => r.teamId !== teamId && r.seed === seed);
      if (duplicate) {
        setError(`Seed #${seed} is already assigned to ${teamsMap[duplicate.teamId] ?? `Team #${duplicate.teamId}`}.`);
        return;
      }
    }

    const res = await tournamentRegistrationsApi.updateStatus(Number(tournamentId), teamId, "confirmed", seed);
    if (!res.success) { setError(res.message); return; }
    setSuccess("Team confirmed successfully.");
    setRegistrations((prev) => prev.map((r) => r.teamId === teamId ? { ...r, status: "confirmed", seed: seed ?? null } : r));
  };

  const handleDisqualify = async (teamId: number) => {
    setError(""); setSuccess("");
    const res = await tournamentRegistrationsApi.updateStatus(Number(tournamentId), teamId, "disqualified");
    if (!res.success) { setError(res.message); return; }
    setSuccess("Team disqualified.");
    setRegistrations((prev) => prev.map((r) => r.teamId === teamId ? { ...r, status: "disqualified" } : r));
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;

  const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };

  return (
    <div className="animate-fade-in">
      <button onClick={() => navigate("/admin/tournaments")}
        className="mb-6 text-xs transition-all flex items-center gap-1"
        style={{ color: "rgba(99,102,241,0.5)" }}
        onMouseEnter={(e) => { e.currentTarget.style.color = "#a5b4fc"; }}
        onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(99,102,241,0.5)"; }}>
        ← Back to tournaments
      </button>

      <PageHeader eyebrow="Admin" title={`${tournamentName || `Tournament #${tournamentId}`} — Registrations`} />

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      {registrations.length === 0 ? (
        <Empty message="No registrations found" />
      ) : (
        <div className="flex flex-col gap-2">
          {registrations.map((r, i) => (
            <div key={r.teamId} className="rounded-2xl px-5 py-4 animate-fade-in flex items-center justify-between gap-4 flex-wrap"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.03), rgba(255,255,255,0.01))",
                border: "1px solid rgba(99,102,241,0.07)",
                animationDelay: `${i * 0.06}s`,
              }}>
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm" style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))",
                  border: "1px solid rgba(99,102,241,0.2)",
                  color: "#a5b4fc",
                }}>
                  {(teamsMap[r.teamId] ?? "?")[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Link to={`/admin/teams/${r.teamId}/profile`} className="text-white font-medium text-sm hover:text-indigo-400 transition-colors">
                      {teamsMap[r.teamId] ?? `Team #${r.teamId}`}
                    </Link>
                    <StatusBadge status={r.status} />
                    {r.seed != null && (
                      <span className="text-xs font-mono px-2 py-0.5 rounded" style={{
                        background: "rgba(245,158,11,0.08)",
                        border: "1px solid rgba(245,158,11,0.15)",
                        color: "#fcd34d",
                      }}>
                        Seed #{r.seed}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
                    Registered {new Date(r.registeredAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {r.status !== "confirmed" && (
                  <input
                    type="number"
                    min="1"
                    placeholder="Seed"
                    value={seedByTeam[r.teamId] ?? ""}
                    onChange={(e) => setSeedByTeam((prev) => ({ ...prev, [r.teamId]: e.target.value }))}
                    className="w-20 rounded-lg px-3 py-1.5 text-xs text-white outline-none"
                    style={inputStyle}
                  />
                )}
                <button onClick={() => handleConfirm(r.teamId)}
                  disabled={r.status === "confirmed"}
                  className="text-xs px-3 py-1.5 rounded-lg transition-all disabled:opacity-30"
                  style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                  onMouseEnter={(e) => { if (r.status !== "confirmed") e.currentTarget.style.background = "rgba(16,185,129,0.15)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.08)"; }}>
                  Confirm ✓
                </button>
                <button onClick={() => handleDisqualify(r.teamId)}
                  disabled={r.status === "disqualified"}
                  className="text-xs px-3 py-1.5 rounded-lg transition-all disabled:opacity-30"
                  style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#fca5a5" }}
                  onMouseEnter={(e) => { if (r.status !== "disqualified") e.currentTarget.style.background = "rgba(239,68,68,0.12)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.06)"; }}>
                  Disqualify ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}