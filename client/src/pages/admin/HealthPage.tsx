import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { healthApi } from "../../api_services/health/HealthAPIService";
import type { HealthStatusDto, LbStatusDto } from "../../types/health/HealthTypes";
import { ErrorBox, NodeBadge, PageHeader, Spinner } from "../../components/ui/UI";

export default function HealthPage() {
  const { token } = useAuth();
  const [status, setStatus] = useState<HealthStatusDto | null>(null);
  const [lbStatus, setLbStatus] = useState<LbStatusDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    if (!token) return;
    setError(""); setLoading(true);
    const [dbRes, lbRes] = await Promise.all([
      healthApi.getDbStatus(token),
      healthApi.getLbStatus(),
    ]);
    if (dbRes.success && dbRes.data) setStatus(dbRes.data);
    else setError(dbRes.message);
    if (lbRes.success && lbRes.data) setLbStatus(lbRes.data);
    setLoading(false);
  };

  useEffect(() => { void load(); }, [token]);

  const runCheck = async () => {
    if (!token) return;
    setChecking(true); setError("");
    const [dbRes, lbRes] = await Promise.all([
      healthApi.runCheck(token),
      healthApi.getLbStatus(),
    ]);
    if (dbRes.success && dbRes.data) setStatus(dbRes.data);
    else setError(dbRes.message);
    if (lbRes.success && lbRes.data) setLbStatus(lbRes.data);
    setChecking(false);
  };

  if (loading) return <div className="flex justify-center py-24"><Spinner /></div>;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Admin"
        title="System Health"
        action={
          <button onClick={runCheck} disabled={checking}
            className="text-xs px-4 py-2 rounded-xl transition-all disabled:opacity-40 flex items-center gap-2"
            style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
            {checking ? <><Spinner size={12} /> Checking...</> : "⟳ Run check"}
          </button>
        }
      />

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {status && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>
              Database Nodes
            </p>
            <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
              Round-robin index: {status.rrIndex}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {status.nodes.map((node, i) => (
              <div key={node.name} className="rounded-2xl px-6 py-5 animate-fade-in" style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                border: "1px solid rgba(99,102,241,0.08)",
                animationDelay: `${i * 0.08}s`,
              }}>
                <div className="flex items-center justify-between mb-4 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{
                      background: node.status === "healthy" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                      border: node.status === "healthy" ? "1px solid rgba(16,185,129,0.2)" : "1px solid rgba(239,68,68,0.2)",
                    }}>
                      <span style={{ color: node.status === "healthy" ? "#34d399" : "#fca5a5" }}>◉</span>
                    </div>
                    <div>
                      <span className="font-mono text-sm font-medium text-white">{node.name}</span>
                      <p className="text-xs font-mono mt-0.5" style={{ color: "rgba(255,255,255,0.25)" }}>{node.host}:{node.port}</p>
                    </div>
                    <NodeBadge status={node.status} />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <Metric label="Reads OK" value={node.successfulReads} color="#34d399" />
                  <Metric label="Reads Fail" value={node.failedReads} color="#fca5a5" />
                  <Metric label="Writes OK" value={node.successfulWrites} color="#34d399" />
                  <Metric label="Writes Fail" value={node.failedWrites} color="#fca5a5" />
                  <Metric label="Last check" value={new Date(node.lastCheck).toLocaleTimeString()} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {lbStatus ? (
        <div>
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs font-mono uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.5)" }}>
              API Nodes (Load Balancer)
            </p>
            <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.2)" }}>
              Strategy: {lbStatus.strategy} · RR index: {lbStatus.rrIndex}
            </span>
          </div>
          <div className="flex flex-col gap-3">
            {lbStatus.nodes.map((node, i) => (
              <div key={node.port} className="rounded-2xl px-6 py-5 animate-fade-in" style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                border: "1px solid rgba(99,102,241,0.08)",
                animationDelay: `${i * 0.08}s`,
              }}>
                <div className="flex items-center justify-between mb-4 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{
                      background: node.status === "healthy" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                      border: node.status === "healthy" ? "1px solid rgba(16,185,129,0.2)" : "1px solid rgba(239,68,68,0.2)",
                    }}>
                      <span style={{ color: node.status === "healthy" ? "#34d399" : "#fca5a5" }}>⬡</span>
                    </div>
                    <div>
                      <span className="font-mono text-sm font-medium text-white">api-{node.port}</span>
                      <p className="text-xs font-mono mt-0.5" style={{ color: "rgba(255,255,255,0.25)" }}>{node.host}:{node.port}</p>
                    </div>
                    <NodeBadge status={node.status} />
                  </div>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Metric label="Active Connections" value={node.activeConnections} />
                  <Metric label="Weight" value={node.weight} />
                  <Metric label="Last check" value={new Date(node.lastCheck).toLocaleTimeString()} />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl px-6 py-5" style={{
          background: "rgba(245,158,11,0.04)",
          border: "1px solid rgba(245,158,11,0.1)",
        }}>
          <p className="text-sm" style={{ color: "rgba(252,211,77,0.6)" }}>
            Load balancer is not available. Start it with <code className="px-1.5 py-0.5 rounded font-mono text-xs" style={{ background: "rgba(255,255,255,0.06)" }}>npm run dev:lb</code>
          </p>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="rounded-xl p-3" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)" }}>
      <p className="text-xs font-mono uppercase tracking-wider mb-1.5" style={{ color: "rgba(255,255,255,0.2)" }}>{label}</p>
      <p className="text-sm font-mono font-medium" style={{ color: color ?? "rgba(255,255,255,0.6)" }}>{value}</p>
    </div>
  );
}