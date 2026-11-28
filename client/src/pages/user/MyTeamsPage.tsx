import { useEffect, useState } from "react";
import { Empty, ErrorBox, PageHeader, SuccessBox } from "../../components/ui/UI";
import { teamInvitationsApi } from "../../api_services/team_invitations/TeamInvitationAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import { tournamentRegistrationsApi } from "../../api_services/tournament_registrations/TournamentRegistrationAPIService";
import { teamMembersApi } from "../../api_services/team_members/TeamMemberAPIService";
import type { TeamDto } from "../../models/teams/TeamDto";
import type { TournamentDto } from "../../models/tournaments/TournamentDto";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { Link } from "react-router-dom";

export default function MyTeamsPage() {
  const { user } = useAuth();
  const [teams, setTeams] = useState<TeamDto[]>([]);
  const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
  const [memberRoles, setMemberRoles] = useState<Record<number, string>>({});
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [inviteQueryByTeam, setInviteQueryByTeam] = useState<Record<number, string>>({});
  const [tournamentByTeam, setTournamentByTeam] = useState<Record<number, string>>({});
  const [transferQueryByTeam, setTransferQueryByTeam] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadRoles = async (teamItems: TeamDto[]) => {
    if (!user || teamItems.length === 0) return;
    const memberResults = await Promise.all(teamItems.map((t) => teamMembersApi.getByTeamId(t.id)));
    const roles: Record<number, string> = {};
    memberResults.forEach((res, i) => {
      if (res.success && res.data) {
        const member = res.data.find((m) => m.userId === user.id);
        if (member) roles[teamItems[i].id] = member.role;
      }
    });
    setMemberRoles(roles);
  };

  useEffect(() => {
    const load = async () => {
      const [teamsRes, tournamentsRes] = await Promise.all([
        teamsApi.getAll(1, 100),
        tournamentsApi.getAll(1, 100),
      ]);
      if (teamsRes.success && teamsRes.data) {
        setTeams(teamsRes.data.items);
        await loadRoles(teamsRes.data.items);
      }
      if (tournamentsRes.success && tournamentsRes.data) setTournaments(tournamentsRes.data.items);
    };
    void load();
  }, []);

  const isCaptain = (team: TeamDto) => memberRoles[team.id] === "captain";

  const createTeam = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(""); setSuccess("");
    if (!name.trim() || !tag.trim()) { setError("Team name and tag are required."); return; }
    const res = await teamsApi.create({ name: name.trim(), tag: tag.trim(), description: description.trim() || null });
    if (!res.success || !res.data) { setError(res.message); return; }
    setTeams((current) => [res.data!, ...current]);
    setMemberRoles((prev) => ({ ...prev, [res.data!.id]: "captain" }));
    setName(""); setTag(""); setDescription("");
    setSuccess("Team created. You are the captain.");
  };

  const inviteUser = async (teamId: number) => {
    setError(""); setSuccess("");
    const query = (inviteQueryByTeam[teamId] ?? "").trim();
    if (!query) { setError("Enter a username to invite."); return; }
    const usersRes = await usersApi.searchByUsername(query);
    const invitedUser = usersRes.data?.find((c) => c.username.toLowerCase() === query.toLowerCase()) ?? usersRes.data?.[0];
    if (!usersRes.success || !invitedUser) { setError("User not found."); return; }
    const inviteRes = await teamInvitationsApi.create(teamId, { invitedUser: invitedUser.id });
    if (!inviteRes.success) { setError(inviteRes.message); return; }
    setInviteQueryByTeam((current) => ({ ...current, [teamId]: "" }));
    setSuccess(`Invitation sent to ${invitedUser.username}.`);
  };

  const registerForTournament = async (teamId: number) => {
    setError(""); setSuccess("");
    const tournamentId = tournamentByTeam[teamId];
    if (!tournamentId) { setError("Select a tournament to register for."); return; }
    const res = await tournamentRegistrationsApi.register(Number(tournamentId), teamId);
    if (!res.success) { setError(res.message); return; }
    setTournamentByTeam((current) => ({ ...current, [teamId]: "" }));
    setSuccess("Team successfully registered for the tournament.");
  };

  const leaveTeam = async (teamId: number) => {
    setError(""); setSuccess("");
    const res = await teamsApi.leave(teamId);
    if (!res.success) { setError(res.message); return; }
    setSuccess("You have left the team.");
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
  };

  const deleteTeam = async (teamId: number) => {
    setError(""); setSuccess("");
    const res = await teamsApi.delete(teamId);
    if (!res.success) { setError(res.message); return; }
    setSuccess("Team deleted successfully.");
    setTeams((prev) => prev.filter((t) => t.id !== teamId));
  };

  const transferCaptaincy = async (teamId: number) => {
    setError(""); setSuccess("");
    const query = (transferQueryByTeam[teamId] ?? "").trim();
    if (!query) { setError("Enter the username of the new captain."); return; }
    const usersRes = await usersApi.searchByUsername(query);
    const targetUser = usersRes.data?.find((c) => c.username.toLowerCase() === query.toLowerCase()) ?? usersRes.data?.[0];
    if (!usersRes.success || !targetUser) { setError("User not found."); return; }
    const res = await teamsApi.transferCaptaincy(teamId, targetUser.id);
    if (!res.success) { setError(res.message); return; }
    setTransferQueryByTeam((current) => ({ ...current, [teamId]: "" }));
    setMemberRoles((prev) => ({ ...prev, [teamId]: "member" }));
    setSuccess(`Captaincy transferred to ${targetUser.username}.`);
  };

  const activeTournaments = tournaments.filter((t) =>
    t.status === "upcoming" || t.status === "registration_open"
  );

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="User" title="My Teams" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      <form onSubmit={createTeam} className="mb-8 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-[1fr_140px_1fr_auto] gap-4" style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
        border: "1px solid rgba(99,102,241,0.12)",
      }}>
        <Field label="Team name">
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Team Alpha" />
        </Field>
        <Field label="Tag">
          <input value={tag} onChange={(e) => setTag(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. ALF" />
        </Field>
        <Field label="Description">
          <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} style={inputStyle} placeholder="Optional description" />
        </Field>
        <div className="flex items-end">
          <button className="w-full rounded-xl px-4 py-3 text-sm font-medium text-white transition-all btn-glow"
            style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}>
            + Create team
          </button>
        </div>
      </form>

      {teams.length === 0 ? (
        <Empty message="You are not part of team yet" />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {teams.map((team, i) => (
            <article key={team.id} className="rounded-2xl p-5 card-hover animate-fade-in" style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
              border: "1px solid rgba(99,102,241,0.08)",
              animationDelay: `${i * 0.08}s`,
            }}>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono px-2 py-0.5 rounded-md" style={{
                        background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc",
                      }}>{team.tag}</span>
                      {isCaptain(team) && (
                        <span className="text-xs font-mono px-2 py-0.5 rounded-md" style={{
                          background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#fcd34d",
                        }}>Captain ★</span>
                      )}
                    </div>
                    <Link to={`/user/teams/${team.id}`} className="text-lg font-bold text-white hover:text-indigo-400 transition-colors">
                      {team.name}
                    </Link>
                    <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>{team.description || "No description"}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {isCaptain(team) ? (
                      <button type="button" onClick={() => deleteTeam(team.id)}
                        className="rounded-xl px-4 py-2 text-xs transition-all"
                        style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", color: "#fca5a5" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.15)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}>
                        Delete team
                      </button>
                    ) : (
                      <button type="button" onClick={() => leaveTeam(team.id)}
                        className="rounded-xl px-4 py-2 text-xs transition-all"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}>
                        Leave team
                      </button>
                    )}
                  </div>
                </div>

                {isCaptain(team) && (
                  <div className="flex flex-col gap-3 pt-3" style={{ borderTop: "1px solid rgba(99,102,241,0.08)" }}>
                    <div className="flex gap-2">
                      <input value={inviteQueryByTeam[team.id] ?? ""}
                        onChange={(e) => setInviteQueryByTeam((current) => ({ ...current, [team.id]: e.target.value }))}
                        placeholder="Invite player by username" className={inputClass} style={inputStyle} />
                      <button type="button" onClick={() => inviteUser(team.id)}
                        className="shrink-0 rounded-xl px-4 py-2.5 text-sm transition-all"
                        style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.2)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.1)"; }}>
                        Invite
                      </button>
                    </div>

                    <div className="flex gap-2">
                      <input value={transferQueryByTeam[team.id] ?? ""}
                        onChange={(e) => setTransferQueryByTeam((current) => ({ ...current, [team.id]: e.target.value }))}
                        placeholder="Transfer captaincy to username" className={inputClass} style={inputStyle} />
                      <button type="button" onClick={() => transferCaptaincy(team.id)}
                        className="shrink-0 rounded-xl px-4 py-2.5 text-sm transition-all"
                        style={{ background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)", color: "#fcd34d" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(245,158,11,0.15)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(245,158,11,0.08)"; }}>
                        Transfer
                      </button>
                    </div>

                    {activeTournaments.length > 0 && (
                      <div className="flex gap-2">
                        <select value={tournamentByTeam[team.id] ?? ""}
                          onChange={(e) => setTournamentByTeam((current) => ({ ...current, [team.id]: e.target.value }))}
                          className={`${inputClass} [&>option]:bg-[#0d0e1a] [&>option]:text-white`} style={inputStyle}>
                          <option value="">Register team for tournament</option>
                          {activeTournaments.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                        <button type="button" onClick={() => registerForTournament(team.id)}
                          className="shrink-0 rounded-xl px-4 py-2.5 text-sm transition-all"
                          style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.15)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.08)"; }}>
                          Register
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

const inputClass = "w-full rounded-xl px-4 py-2.5 text-sm text-white outline-none transition-all [&::placeholder]:text-white/20";
const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label>
      <span className="mb-2 block text-xs font-medium uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>{label}</span>
      {children}
    </label>
  );
}