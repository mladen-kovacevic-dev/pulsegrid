import { useEffect, useState } from "react";
import { auditLogApi } from "../../api_services/audit_log/AuditLogAPIService";
import { Empty, ErrorBox, PageHeader, Spinner } from "../../components/ui/UI";
import type { AuditLogDto } from "../../models/audit/AuditLogDto";

const actionColors: Record<string, { bg: string; border: string; color: string }> = {
  login: { bg: "rgba(99,102,241,0.08)", border: "rgba(99,102,241,0.2)", color: "#a5b4fc" },
  register: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)", color: "#34d399" },
  create_game: { bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.2)", color: "#c4b5fd" },
  update_game: { bg: "rgba(139,92,246,0.06)", border: "rgba(139,92,246,0.15)", color: "#c4b5fd" },
  delete_game: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)", color: "#fca5a5" },
  create_tournament: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)", color: "#fcd34d" },
  update_tournament: { bg: "rgba(245,158,11,0.06)", border: "rgba(245,158,11,0.15)", color: "#fcd34d" },
  generate_bracket: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)", color: "#34d399" },
  register_team: { bg: "rgba(99,102,241,0.08)", border: "rgba(99,102,241,0.2)", color: "#a5b4fc" },
  deactivate_user: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.2)", color: "#fca5a5" },
  change_role: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)", color: "#fcd34d" },
};

const getActionStyle = (action: string) =>
  actionColors[action] ?? { bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" };

export default function AuditLogPage() {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await auditLogApi.getAll(1, 100);
      if (res.success && res.data) setLogs(res.data.items);
      else setError(res.message);
      setLoading(false);
    };
    void load();
  }, []);

  const formatTime = (createdAt: string | Date) => {
    const d = new Date(createdAt);
    d.setHours(d.getHours() + 2);
    return d.toLocaleString();
  };

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Admin" title="Audit Log" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : logs.length === 0 ? (
        <Empty message="No audit events" />
      ) : (
        <div className="flex flex-col gap-2">
          {logs.map((log, i) => {
            const style = getActionStyle(log.action);
            return (
              <div key={log.id} className="rounded-2xl px-5 py-3.5 animate-fade-in flex items-center gap-4 flex-wrap"
                style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.03), rgba(255,255,255,0.01))",
                  border: "1px solid rgba(99,102,241,0.06)",
                  animationDelay: `${i * 0.03}s`,
                }}>
                {/* Time */}
                <span className="text-xs font-mono shrink-0" style={{ color: "rgba(255,255,255,0.2)", minWidth: "140px" }}>
                  {formatTime(log.createdAt)}
                </span>

                {/* Action badge */}
                <span className="text-xs font-mono px-2.5 py-1 rounded-lg shrink-0" style={{
                  background: style.bg,
                  border: `1px solid ${style.border}`,
                  color: style.color,
                }}>
                  {log.action}
                </span>

                {/* Entity */}
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {log.entity && (
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.3)" }}>
                      {log.entity}
                      {log.entityId ? <span style={{ color: "rgba(99,102,241,0.5)" }}> #{log.entityId}</span> : ""}
                    </span>
                  )}
                </div>

                {/* User + IP */}
                <div className="flex items-center gap-3 shrink-0">
                  {log.userId && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded-md" style={{
                      background: "rgba(99,102,241,0.06)",
                      border: "1px solid rgba(99,102,241,0.12)",
                      color: "rgba(165,180,252,0.6)",
                    }}>
                      user #{log.userId}
                    </span>
                  )}
                  {log.ipAddress && (
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.15)" }}>
                      {log.ipAddress}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}