import { useEffect, useState } from "react";
import { Empty, ErrorBox, PageHeader, SuccessBox, Spinner } from "../../components/ui/UI";
import { gamesApi } from "../../api_services/games/GameAPIService";
import type { GameDto } from "../../models/games/GameDto";

export default function GamesPage() {
  const [games, setGames] = useState<GameDto[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [genre, setGenre] = useState("");
  const [maxPlayersPerTeam, setMaxPlayersPerTeam] = useState("5");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editGenre, setEditGenre] = useState("");
  const [editMaxPlayers, setEditMaxPlayers] = useState("5");

  useEffect(() => {
    const load = async () => {
      const res = await gamesApi.getAll(1, 100);
      if (!res.success || !res.data) { setError(res.message); return; }
      setGames(res.data.items);
      setLoading(false);
    };
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(""); setSuccess("");
    const players = parseInt(maxPlayersPerTeam, 10);
    if (!name.trim()) { setError("Game name is required."); return; }
    if (isNaN(players) || players < 1) { setError("Players per team must be at least 1."); return; }
    const res = await gamesApi.create({ name: name.trim(), logo: null, genre: genre.trim() || null, maxPlayersPerTeam: players });
    if (!res.success || !res.data) { setError(res.message); return; }
    setSuccess("Game created successfully.");
    setGames((prev) => [res.data!, ...prev]);
    setName(""); setGenre(""); setMaxPlayersPerTeam("5");
  };

  const startEdit = (game: GameDto) => {
    setEditingId(game.id);
    setEditName(game.name);
    setEditGenre(game.genre ?? "");
    setEditMaxPlayers(String(game.maxPlayersPerTeam));
  };

  const cancelEdit = () => { setEditingId(null); };

  const handleUpdate = async (id: number) => {
    setError(""); setSuccess("");
    const players = parseInt(editMaxPlayers, 10);
    if (!editName.trim()) { setError("Game name is required."); return; }
    if (isNaN(players) || players < 1) { setError("Players per team must be at least 1."); return; }
    const res = await gamesApi.update(id, { name: editName.trim(), logo: null, genre: editGenre.trim() || null, maxPlayersPerTeam: players });
    if (!res.success) { setError(res.message); return; }
    setSuccess("Game updated successfully.");
    setGames((prev) => prev.map((g) => g.id === id ? { ...g, name: editName.trim(), genre: editGenre.trim() || null, maxPlayersPerTeam: players } : g));
    setEditingId(null);
  };

  const handleDelete = async (id: number) => {
    setError(""); setSuccess("");
    const res = await gamesApi.delete(id);
    if (!res.success) { setError(res.message); return; }
    setSuccess("Game deleted successfully.");
    setGames((prev) => prev.filter((g) => g.id !== id));
  };

  const inputClass = "w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all";
  const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };
  const inlineInput = "w-full rounded-lg px-2 py-1.5 text-sm text-white outline-none";
  const inlineStyle = { background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)" };

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Admin" title="Games" />

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      <div className="grid grid-cols-1 xl:grid-cols-[320px_1fr] gap-6">
        {/* Create form */}
        <div className="rounded-2xl p-5" style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
          border: "1px solid rgba(99,102,241,0.12)",
        }}>
          <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
            Add new game
          </p>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. Valorant" />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Genre</label>
              <input value={genre} onChange={(e) => setGenre(e.target.value)} className={inputClass} style={inputStyle} placeholder="e.g. FPS" />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Players per team</label>
              <input type="number" min="1" value={maxPlayersPerTeam} onChange={(e) => setMaxPlayersPerTeam(e.target.value)} className={inputClass} style={inputStyle} />
            </div>
            <button type="submit" className="rounded-xl py-3 text-sm font-medium text-white transition-all btn-glow"
              style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}>
              + Add game
            </button>
          </form>
        </div>

        {/* Games list */}
        <div>
          {loading ? (
            <div className="flex justify-center py-24"><Spinner /></div>
          ) : games.length === 0 ? (
            <Empty message="No games found" />
          ) : (
            <div className="flex flex-col gap-2">
              {games.map((game, i) => (
                <div key={game.id} className="rounded-2xl px-5 py-4 animate-fade-in" style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.03), rgba(255,255,255,0.01))",
                  border: "1px solid rgba(99,102,241,0.07)",
                  animationDelay: `${i * 0.06}s`,
                }}>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                    }}>
                      <span style={{ color: "#a5b4fc" }}>◈</span>
                    </div>

                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Name</p>
                        {editingId === game.id ? (
                          <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inlineInput} style={inlineStyle} />
                        ) : (
                          <p className="text-white font-medium text-sm">{game.name}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Genre</p>
                        {editingId === game.id ? (
                          <input value={editGenre} onChange={(e) => setEditGenre(e.target.value)} className={inlineInput} style={inlineStyle} placeholder="e.g. FPS" />
                        ) : (
                          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>{game.genre ?? "—"}</p>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Players/Team</p>
                        {editingId === game.id ? (
                          <input type="number" min="1" value={editMaxPlayers} onChange={(e) => setEditMaxPlayers(e.target.value)} className={`${inlineInput} w-20`} style={inlineStyle} />
                        ) : (
                          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>{game.maxPlayersPerTeam}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      {editingId === game.id ? (
                        <>
                          <button onClick={() => handleUpdate(game.id)}
                            className="text-xs px-3 py-1.5 rounded-lg transition-all"
                            style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", color: "#34d399" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.2)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(16,185,129,0.1)"; }}>
                            Save
                          </button>
                          <button onClick={cancelEdit}
                            className="text-xs px-3 py-1.5 rounded-lg transition-all"
                            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.4)" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button onClick={() => startEdit(game)}
                            className="text-xs px-3 py-1.5 rounded-lg transition-all"
                            style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
                            Edit
                          </button>
                          <button onClick={() => handleDelete(game.id)}
                            className="text-xs px-3 py-1.5 rounded-lg transition-all"
                            style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#fca5a5" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.06)"; }}>
                            Delete
                          </button>
                        </>
                      )}
                    </div>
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