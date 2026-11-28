import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, SuccessBox, Spinner, StatusBadge } from "../../components/ui/UI";
import { tournamentsApi } from "../../api_services/tournaments/TournamentAPIService";
import { gamesApi } from "../../api_services/games/GameAPIService";
import type { TournamentDto } from "../../models/tournaments/TournamentDto.ts";
import type { GameDto } from "../../models/games/GameDto";

export default function TournamentsPage() {
    const navigate = useNavigate();
    const [tournaments, setTournaments] = useState<TournamentDto[]>([]);
    const [games, setGames] = useState<GameDto[]>([]);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(true);

    const [gameId, setGameId] = useState("");
    const [name, setName] = useState("");
    const [format, setFormat] = useState("single_elimination");
    const [maxTeams, setMaxTeams] = useState("8");
    const [registrationDeadline, setRegistrationDeadline] = useState("");
    const [startDate, setStartDate] = useState("");
    const [prizePool, setPrizePool] = useState("0");

    const [editingId, setEditingId] = useState<number | null>(null);
    const [editGameId, setEditGameId] = useState("");
    const [editName, setEditName] = useState("");
    const [editFormat, setEditFormat] = useState("single_elimination");
    const [editMaxTeams, setEditMaxTeams] = useState("8");

    useEffect(() => {
        const load = async () => {
            const [tournamentsRes, gamesRes] = await Promise.all([
                tournamentsApi.getAll(1, 100),
                gamesApi.getAll(1, 100),
            ]);
            if (tournamentsRes.success && tournamentsRes.data) setTournaments(tournamentsRes.data.items);
            if (gamesRes.success && gamesRes.data) setGames(gamesRes.data.items);
            setLoading(false);
        };
        void load();
    }, []);

    const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(""); setSuccess("");
        if (!name.trim()) { setError("Tournament name is required."); return; }
        if (!gameId) { setError("Game is required."); return; }
        if (!registrationDeadline || !startDate) { setError("Dates are required."); return; }
        const res = await tournamentsApi.create({
            gameId: Number(gameId), name: name.trim(), format,
            maxTeams: Number(maxTeams),
            registrationDeadline: new Date(registrationDeadline).toISOString(),
            startDate: new Date(startDate).toISOString(),
            prizePool: Number(prizePool),
        });
        if (!res.success || !res.data) { setError(res.message); return; }
        setSuccess("Tournament created successfully.");
        setName(""); setGameId(""); setFormat("single_elimination");
        setMaxTeams("8"); setRegistrationDeadline(""); setStartDate(""); setPrizePool("0");
        setTournaments((prev) => [res.data!, ...prev]);
    };

    const startEdit = (t: TournamentDto) => {
        setEditingId(t.id); setEditGameId(String(t.gameId));
        setEditName(t.name); setEditFormat(t.format); setEditMaxTeams(String(t.maxTeams));
    };

    const cancelEdit = () => setEditingId(null);

    const handleUpdate = async (t: TournamentDto) => {
        setError(""); setSuccess("");
        if (!editName.trim()) { setError("Tournament name is required."); return; }
        const res = await tournamentsApi.update(t.id, {
            gameId: Number(editGameId), name: editName.trim(), format: editFormat,
            maxTeams: Number(editMaxTeams),
            registrationDeadline: new Date(t.registrationDeadline).toISOString(),
            startDate: new Date(t.startDate).toISOString(),
            prizePool: t.prizePool,
        });
        if (!res.success) { setError(res.message); return; }
        setSuccess("Tournament updated successfully.");
        setTournaments((prev) => prev.map((item) =>
            item.id === t.id ? { ...item, name: editName.trim(), gameId: Number(editGameId), format: editFormat, maxTeams: Number(editMaxTeams) } : item
        ));
        setEditingId(null);
    };

    const handleDelete = async (id: number) => {
        setError(""); setSuccess("");
        const res = await tournamentsApi.delete(id);
        if (!res.success) { setError(res.message); return; }
        setSuccess("Tournament deleted successfully.");
        setTournaments((prev) => prev.filter((t) => t.id !== id));
    };

    const handleUpdateStatus = async (id: number, status: string) => {
        setError(""); setSuccess("");
        const res = await tournamentsApi.updateStatus(id, status);
        if (!res.success) { setError(res.message); return; }
        setSuccess("Status updated.");
        setTournaments((prev) => prev.map((t) => t.id === id ? { ...t, status } : t));
    };

    const inputClass = "w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all";
    const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };
    const selectStyle = { background: "rgba(10,11,20,0.9)", border: "1px solid rgba(99,102,241,0.12)" };
    const inlineInput = "w-full rounded-lg px-2 py-1.5 text-sm text-white outline-none";
    const inlineStyle = { background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)" };

    return (
        <div className="animate-fade-in">
            <PageHeader eyebrow="Admin" title="Tournaments" />

            {error && <div className="mb-4"><ErrorBox message={error} /></div>}
            {success && <div className="mb-4"><SuccessBox message={success} /></div>}

            <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-6">
                {/* Create form */}
                <div className="rounded-2xl p-5" style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(99,102,241,0.12)",
                }}>
                    <p className="text-xs font-mono uppercase tracking-widest mb-4" style={{ color: "rgba(99,102,241,0.5)" }}>
                        Create tournament
                    </p>
                    <form onSubmit={handleCreate} className="flex flex-col gap-4">
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Name</label>
                            <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} style={inputStyle} placeholder="Tournament name" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Game</label>
                            <select value={gameId} onChange={(e) => setGameId(e.target.value)} className={`${inputClass} [&>option]:bg-[#0d0e1a]`} style={selectStyle}>
                                <option value="">Select a game</option>
                                {games.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Format</label>
                            <select value={format} onChange={(e) => setFormat(e.target.value)} className={`${inputClass} [&>option]:bg-[#0d0e1a]`} style={selectStyle}>
                                <option value="single_elimination">Single Elimination</option>
                                <option value="double_elimination">Double Elimination</option>
                                <option value="round_robin">Round Robin</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Max Teams</label>
                            <input type="number" min="4" max="256" value={maxTeams} onChange={(e) => setMaxTeams(e.target.value)} className={inputClass} style={inputStyle} />
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Registration Deadline</label>
                            <div className="flex gap-2">
                                <input type="date" value={registrationDeadline.split("T")[0] ?? ""} onChange={(e) => setRegistrationDeadline(e.target.value + "T" + (registrationDeadline.split("T")[1] ?? "00:00"))} className={inputClass} style={inputStyle} />
                                <input type="time" value={registrationDeadline.split("T")[1] ?? "00:00"} onChange={(e) => setRegistrationDeadline((registrationDeadline.split("T")[0] ?? "") + "T" + e.target.value)} className="w-32 rounded-xl px-3 py-3 text-sm text-white outline-none" style={inputStyle} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Start Date</label>
                            <div className="flex gap-2">
                                <input type="date" value={startDate.split("T")[0] ?? ""} onChange={(e) => setStartDate(e.target.value + "T" + (startDate.split("T")[1] ?? "00:00"))} className={inputClass} style={inputStyle} />
                                <input type="time" value={startDate.split("T")[1] ?? "00:00"} onChange={(e) => setStartDate((startDate.split("T")[0] ?? "") + "T" + e.target.value)} className="w-32 rounded-xl px-3 py-3 text-sm text-white outline-none" style={inputStyle} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>Prize Pool ($)</label>
                            <input type="number" min="0" value={prizePool} onChange={(e) => setPrizePool(e.target.value)} className={inputClass} style={inputStyle} />
                        </div>
                        <button type="submit" className="rounded-xl py-3 text-sm font-medium text-white transition-all btn-glow"
                            style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))", border: "1px solid rgba(99,102,241,0.3)" }}>
                            + Create tournament
                        </button>
                    </form>
                </div>

                {/* List */}
                <div>
                    {loading ? (
                        <div className="flex justify-center py-24"><Spinner /></div>
                    ) : tournaments.length === 0 ? (
                        <Empty message="No tournaments found" />
                    ) : (
                        <div className="flex flex-col gap-2">
                            {tournaments.map((t, i) => (
                                <div key={t.id} className="rounded-2xl p-4 animate-fade-in" style={{
                                    background: "linear-gradient(135deg, rgba(99,102,241,0.03), rgba(255,255,255,0.01))",
                                    border: "1px solid rgba(99,102,241,0.07)",
                                    animationDelay: `${i * 0.06}s`,
                                }}>
                                    {editingId === t.id ? (
                                        <div className="flex flex-col gap-3">
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                <div>
                                                    <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Name</p>
                                                    <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inlineInput} style={inlineStyle} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Game</p>
                                                    <select value={editGameId} onChange={(e) => setEditGameId(e.target.value)} className={`${inlineInput} [&>option]:bg-[#0d0e1a]`} style={{ ...inlineStyle, background: "rgba(10,11,20,0.9)" }}>
                                                        {games.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Format</p>
                                                    <select value={editFormat} onChange={(e) => setEditFormat(e.target.value)} className={`${inlineInput} [&>option]:bg-[#0d0e1a]`} style={{ ...inlineStyle, background: "rgba(10,11,20,0.9)" }}>
                                                        <option value="single_elimination">Single Elimination</option>
                                                        <option value="double_elimination">Double Elimination</option>
                                                        <option value="round_robin">Round Robin</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Max Teams</p>
                                                    <input type="number" min="4" value={editMaxTeams} onChange={(e) => setEditMaxTeams(e.target.value)} className={inlineInput} style={inlineStyle} />
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.4)" }}>Status</p>
                                                <select defaultValue={t.status} onChange={(e) => handleUpdateStatus(t.id, e.target.value)} className={`${inlineInput} w-48 [&>option]:bg-[#0d0e1a]`} style={{ ...inlineStyle, background: "rgba(10,11,20,0.9)" }}>
                                                    <option value="upcoming">upcoming</option>
                                                    <option value="registration_open">registration_open</option>
                                                    <option value="registration_closed">registration_closed</option>
                                                    <option value="ongoing">ongoing</option>
                                                    <option value="completed">completed</option>
                                                    <option value="cancelled">cancelled</option>
                                                </select>
                                            </div>
                                            <div className="flex gap-2">
                                                <button onClick={() => handleUpdate(t)}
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
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between gap-4 flex-wrap">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-1 flex-wrap">
                                                    <h3 className="text-white font-medium text-sm">{t.name}</h3>
                                                    <StatusBadge status={t.status} />
                                                </div>
                                                <div className="flex gap-4 flex-wrap">
                                                    <span className="text-xs font-mono" style={{ color: "rgba(99,102,241,0.6)" }}>◈ {t.gameName || `Game #${t.gameId}`}</span>
                                                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>{t.format.replace("_", " ")}</span>
                                                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>{t.registeredTeams ?? 0} / {t.maxTeams} teams</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 shrink-0">
                                                <button onClick={() => startEdit(t)}
                                                    className="text-xs px-3 py-1.5 rounded-lg transition-all"
                                                    style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                                                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                                                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
                                                    Edit
                                                </button>
                                                <button onClick={() => navigate(`/admin/tournaments/${t.id}/registrations`)}
                                                    className="text-xs px-3 py-1.5 rounded-lg transition-all"
                                                    style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.12)", color: "rgba(165,180,252,0.7)" }}
                                                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.12)"; }}
                                                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.06)"; }}>
                                                    Registrations
                                                </button>
                                                <button onClick={() => handleDelete(t.id)}
                                                    className="text-xs px-3 py-1.5 rounded-lg transition-all"
                                                    style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#fca5a5" }}
                                                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; }}
                                                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.06)"; }}>
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}