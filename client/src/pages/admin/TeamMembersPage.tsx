import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, SuccessBox, Spinner } from "../../components/ui/UI";
import { teamMembersApi } from "../../api_services/team_members/TeamMemberAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { teamInvitationsApi } from "../../api_services/team_invitations/TeamInvitationAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import type { TeamMemberDto } from "../../models/team_members/TeamMemberDto";
import type { UserDto } from "../../models/user/UserTypes";

type UserInfo = { username: string; avatar: string | null };

export default function TeamMembersPage() {
  const { teamId } = useParams();
  const parsedTeamId = parseInt(String(teamId ?? "0"), 10);

  const [members, setMembers] = useState<TeamMemberDto[]>([]);
  const [usersMap, setUsersMap] = useState<Record<number, UserInfo>>({});
  const [teamName, setTeamName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [results, setResults] = useState<UserDto[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (isNaN(parsedTeamId) || parsedTeamId < 1) { setError("Invalid team ID."); return; }
      const [membersRes, usersRes, teamRes] = await Promise.all([
        teamMembersApi.getByTeamId(parsedTeamId),
        usersApi.getAll(),
        teamsApi.getById(parsedTeamId),
      ]);
      if (!membersRes.success || !membersRes.data) { setError(membersRes.message); return; }
      setMembers(membersRes.data);
      if (usersRes.success && usersRes.data) {
        const map: Record<number, UserInfo> = {};
        usersRes.data.forEach((u) => { map[u.id] = { username: u.username, avatar: u.avatar ?? null }; });
        setUsersMap(map);
      }
      if (teamRes.success && teamRes.data) setTeamName(teamRes.data.name);
      setLoading(false);
    };
    void load();
  }, [parsedTeamId]);

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(""); setSuccess(""); setResults([]);
    const query = searchQuery.trim();
    if (!query) { setError("Enter a username to search."); return; }
    setIsSearching(true);
    const res = await usersApi.searchByUsername(query);
    setIsSearching(false);
    if (!res.success || !res.data) { setError(res.message); return; }
    const existingMemberIds = new Set(members.map((m) => m.userId));
    const filtered = res.data.filter((user) => !existingMemberIds.has(user.id));
    setResults(filtered);
    if (filtered.length === 0) setSuccess("No users found matching that username.");
  };

  const handleInvite = async (user: UserDto) => {
    setError(""); setSuccess("");
    const res = await teamInvitationsApi.create(parsedTeamId, { invitedUser: user.id });
    if (!res.success || !res.data) { setError(res.message); return; }
    setSuccess(`Invitation sent to ${user.username}.`);
    setResults((prev) => prev.filter((u) => u.id !== user.id));
  };

  const inputClass = "w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all";
  const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Admin" title={`${teamName || `Team #${parsedTeamId}`} — Members`} />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        {/* Invite */}
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl p-5" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
            border: "1px solid rgba(99,102,241,0.12)",
          }}>
            <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
              Invite player
            </p>
            <form onSubmit={handleSearch} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Username</label>
                <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                  className={inputClass} style={inputStyle} placeholder="Search by username" />
              </div>
              <button type="submit" disabled={isSearching}
                className="rounded-xl py-3 text-sm font-medium text-white transition-all disabled:opacity-50 btn-glow"
                style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}>
                {isSearching ? "Searching..." : "Search users"}
              </button>
            </form>
          </div>

          {results.length > 0 && (
            <div className="rounded-2xl p-5" style={{
              background: "rgba(99,102,241,0.04)",
              border: "1px solid rgba(99,102,241,0.08)",
            }}>
              <p className="text-xs font-mono uppercase tracking-widest mb-3" style={{ color: "rgba(99,102,241,0.4)" }}>
                Results
              </p>
              <div className="flex flex-col gap-2">
                {results.map((user) => (
                  <div key={user.id} className="rounded-xl px-4 py-3 flex items-center justify-between gap-4"
                    style={{ background: "rgba(99,102,241,0.04)", border: "1px solid rgba(99,102,241,0.08)" }}>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center font-semibold text-sm overflow-hidden shrink-0" style={{
                        background: "rgba(99,102,241,0.1)",
                        border: "1px solid rgba(99,102,241,0.2)",
                        color: "#a5b4fc",
                      }}>
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.username} className="w-full h-full object-cover" />
                        ) : (
                          user.username[0]?.toUpperCase()
                        )}
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">{user.username}</p>
                        <p className="text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>{user.email}</p>
                      </div>
                    </div>
                    <button onClick={() => handleInvite(user)}
                      className="text-xs px-3 py-1.5 rounded-lg transition-all shrink-0"
                      style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.2)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.1)"; }}>
                      Invite →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Members list */}
        <div>
          <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
            Members — {members.length}
          </p>
          {members.length === 0 ? (
            <Empty message="No team members found" />
          ) : (
            <div className="flex flex-col gap-2">
              {members.map((member, i) => (
                <div key={`${member.teamId}-${member.userId}-${i}`}
                  className="rounded-2xl px-5 py-4 animate-fade-in flex items-center justify-between gap-4"
                  style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.03), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(99,102,241,0.07)",
                    animationDelay: `${i * 0.06}s`,
                  }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center font-semibold text-sm shrink-0 overflow-hidden" style={{
                      background: member.role === "captain"
                        ? "linear-gradient(135deg, rgba(245,158,11,0.2), rgba(245,158,11,0.1))"
                        : "rgba(99,102,241,0.1)",
                      border: member.role === "captain"
                        ? "1px solid rgba(245,158,11,0.3)"
                        : "1px solid rgba(99,102,241,0.2)",
                      color: member.role === "captain" ? "#fcd34d" : "#a5b4fc",
                    }}>
                      {usersMap[member.userId]?.avatar ? (
                        <img src={usersMap[member.userId].avatar!} alt="avatar" className="w-full h-full object-cover" />
                      ) : (
                        (usersMap[member.userId]?.username ?? "?")[0]?.toUpperCase()
                      )}
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm">{usersMap[member.userId]?.username ?? `User #${member.userId}`}</p>
                      <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.25)" }}>
                        Joined {member.joinedAt ? new Date(member.joinedAt).toLocaleDateString() : "—"}
                      </p>
                    </div>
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
      </div>
    </div>
  );
}