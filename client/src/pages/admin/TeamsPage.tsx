import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, SuccessBox, Spinner } from "../../components/ui/UI";
import { teamsApi } from "../../api_services/teams/TeamAPIService";
import type { TeamDto } from "../../models/teams/TeamDto";

export default function TeamsPage() {
  const navigate = useNavigate();
  const [teams, setTeams] = useState<TeamDto[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await teamsApi.getAll(1, 100);
      if (!res.success || !res.data) { setError(res.message); return; }
      setTeams(res.data.items);
      setLoading(false);
    };
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!name.trim()) { setError("Team name is required."); return; }
    if (!tag.trim()) { setError("Team tag is required."); return; }
    const res = await teamsApi.create({ name: name.trim(), tag: tag.trim(), logo: null, description: description.trim() || null });
    if (!res.success || !res.data) { setError(res.message); return; }
    setSuccess("Team created successfully.");
    setTeams((prev) => [res.data!, ...prev]);
    setName(""); setTag(""); setDescription("");
  };

  const inputClass = "w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all";
  const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Admin" title="Teams" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        {/* Create form */}
        <div className="rounded-2xl p-5" style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
          border: "1px solid rgba(99,102,241,0.12)",
        }}>
          <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
            Create team
          </p>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Team Alpha" />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Tag</label>
              <input value={tag} onChange={(e) => setTag(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. ALF" />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)}
                className={`${inputClass} resize-none`} style={inputStyle}
                rows={3} placeholder="Short team description" />
            </div>
            <button type="submit" className="rounded-xl py-3 text-sm font-medium text-white transition-all btn-glow"
              style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}>
              + Create team
            </button>
          </form>
        </div>

        {/* Teams list */}
        <div>
          {loading ? (
            <div className="flex justify-center py-24"><Spinner /></div>
          ) : teams.length === 0 ? (
            <Empty message="No teams found" />
          ) : (
            <div className="flex flex-col gap-2">
              {teams.map((team, i) => (
                <div key={team.id} className="rounded-2xl px-5 py-4 animate-fade-in flex items-center justify-between gap-4 flex-wrap"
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
                      {team.tag.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Link to={`/admin/teams/${team.id}/profile`} className="text-white font-medium text-sm hover:text-indigo-400 transition-colors">
                          {team.name}
                        </Link>
                        <span className="text-xs font-mono px-1.5 py-0.5 rounded" style={{
                          background: "rgba(99,102,241,0.08)",
                          border: "1px solid rgba(99,102,241,0.15)",
                          color: "#a5b4fc",
                        }}>{team.tag}</span>
                      </div>
                      <p className="text-xs truncate" style={{ color: "rgba(255,255,255,0.25)" }}>
                        {team.description ?? "No description"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.15)" }}>#{team.id}</span>
                    <button onClick={() => navigate(`/admin/teams/${team.id}/members`)}
                      className="text-xs px-3 py-1.5 rounded-lg transition-all"
                      style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
                      Members →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}