import { useEffect, useState } from "react";
import { Empty, ErrorBox, PageHeader, SuccessBox } from "../../components/ui/UI";
import { teamInvitationsApi } from "../../api_services/team_invitations/TeamInvitationAPIService";
import { usersApi } from "../../api_services/users/UsersAPIService";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import type { TeamInvitationDto } from "../../models/team_invitations/TeamInvitationDto";

export default function MyInvitationsPage() {
  const [invitations, setInvitations] = useState<TeamInvitationDto[]>([]);
  const [usersMap, setUsersMap] = useState<Record<number, string>>({});
  const [teamsMap, setTeamsMap] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const load = async () => {
      const invRes = await teamInvitationsApi.getMine();
      if (!invRes.success || !invRes.data) { setError(invRes.message); return; }
      setInvitations(invRes.data);

      if (invRes.data.length > 0) {
        const uniqueTeamIds = [...new Set(invRes.data.map((i) => i.teamId))];
        const uniqueUserIds = [...new Set(invRes.data.map((i) => i.invitedBy))];

        const [teamResults, userResults] = await Promise.all([
          Promise.all(uniqueTeamIds.map((id) => teamsApi.getById(id))),
          Promise.all(uniqueUserIds.map((id) => usersApi.getProfile(id))),
        ]);

        const tMap: Record<number, string> = {};
        teamResults.forEach((r) => { if (r.success && r.data) tMap[r.data.id] = r.data.name; });
        setTeamsMap(tMap);

        const uMap: Record<number, string> = {};
        userResults.forEach((r) => { if (r.success && r.data) uMap[r.data.id] = r.data.username; });
        setUsersMap(uMap);
      }
    };
    void load();
  }, []);

  const handleUpdateStatus = async (invitationId: number, status: "accepted" | "declined") => {
    setError(""); setSuccess("");
    const res = await teamInvitationsApi.updateStatus(invitationId, { status });
    if (!res.success || !res.data) { setError(res.message); return; }
    setSuccess(status === "accepted" ? "Invitation accepted." : "Invitation declined.");
    setInvitations((prev) =>
      prev.map((inv) => inv.id === invitationId ? { ...inv, status: res.data!.status } : inv)
    );
  };

  const pending = invitations.filter((i) => i.status === "pending");
  const others = invitations.filter((i) => i.status !== "pending");

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="User" title="Invitations" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      {invitations.length === 0 ? (
        <Empty message="No team invitations found" />
      ) : (
        <div className="flex flex-col gap-4">
          {pending.length > 0 && (
            <>
              <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>
                Pending — {pending.length}
              </p>
              {pending.map((inv, i) => (
                <div key={inv.id} className="rounded-2xl p-5 animate-fade-in" style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
                  border: "1px solid rgba(99,102,241,0.15)",
                  animationDelay: `${i * 0.08}s`,
                }}>
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 dot-pulse" />
                        <span className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(245,158,11,0.7)" }}>pending</span>
                      </div>
                      <h3 className="text-white font-semibold">{teamsMap[inv.teamId] ?? `Team #${inv.teamId}`}</h3>
                      <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.3)" }}>
                        Invited by {usersMap[inv.invitedBy] ?? `User #${inv.invitedBy}`}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleUpdateStatus(inv.id, "accepted")}
                        className="rounded-xl px-4 py-2 text-sm font-medium transition-all"
                        style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.2)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.1)"; }}>
                        Accept ✓
                      </button>
                      <button onClick={() => handleUpdateStatus(inv.id, "declined")}
                        className="rounded-xl px-4 py-2 text-sm font-medium transition-all"
                        style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)", color: "#fca5a5" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.15)"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}>
                        Decline ✕
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}

          {others.length > 0 && (
            <>
              <p className="text-xs font-mono uppercase tracking-widest mt-2" style={{ color: "rgba(255,255,255,0.2)" }}>
                Resolved — {others.length}
              </p>
              {others.map((inv, i) => (
                <div key={inv.id} className="rounded-2xl p-5 animate-fade-in" style={{
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  animationDelay: `${i * 0.08}s`,
                }}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${inv.status === "accepted" ? "bg-emerald-400" : "bg-red-400"}`} />
                        <span className="text-xs font-mono uppercase tracking-widest" style={{
                          color: inv.status === "accepted" ? "rgba(52,211,153,0.6)" : "rgba(252,165,165,0.6)",
                        }}>{inv.status}</span>
                      </div>
                      <h3 className="text-white/50 font-medium">{teamsMap[inv.teamId] ?? `Team #${inv.teamId}`}</h3>
                      <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.2)" }}>
                        Invited by {usersMap[inv.invitedBy] ?? `User #${inv.invitedBy}`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}