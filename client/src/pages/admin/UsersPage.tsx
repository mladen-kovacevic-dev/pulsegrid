import { useEffect, useState } from "react";
import { PageHeader, RoleBadge, Empty, ErrorBox, SuccessBox, Spinner } from "../../components/ui/UI";
import { usersApi } from "../../api_services/users/UsersAPIService";
import type { UserDto } from "../../models/user/UserTypes";

export default function UsersPage() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const load = async () => {
      setError("");
      const res = await usersApi.getAll();
      if (res.success) setUsers(res.data ?? []);
      else setError(res.message);
      setLoading(false);
    };
    void load();
  }, []);

  const handleDeactivate = async (id: number) => {
    setError(""); setSuccess("");
    const res = await usersApi.deactivate(id);
    if (!res.success) { setError(res.message); return; }
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, isActive: 0 } : u));
    setSuccess("User has been deactivated.");
  };

  const handleChangeRole = async (id: number, currentRole: string) => {
    setError(""); setSuccess("");
    const newRole = currentRole === "admin" ? "user" : "admin";
    const res = await usersApi.changeRole(id, newRole);
    if (!res.success) { setError(res.message); return; }
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, role: newRole } : u));
    setSuccess(`Role changed to ${newRole}.`);
  };

  const filtered = users.filter((u) =>
    u.username.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="Admin" title="Users" />

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      {/* Search */}
      <div className="mb-6">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by username or email..."
          className="w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all"
          style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" }}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : filtered.length === 0 ? (
        <Empty message="No users found" />
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((u, i) => (
            <div key={u.id} className="rounded-2xl px-5 py-4 animate-fade-in flex items-center justify-between gap-4 flex-wrap"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.03), rgba(255,255,255,0.01))",
                border: "1px solid rgba(99,102,241,0.07)",
                animationDelay: `${i * 0.06}s`,
              }}>
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center font-semibold text-sm shrink-0 overflow-hidden" style={{
                  background: u.role === "admin"
                    ? "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))"
                    : "rgba(255,255,255,0.06)",
                  border: u.role === "admin" ? "1px solid rgba(99,102,241,0.3)" : "1px solid rgba(255,255,255,0.1)",
                  color: u.role === "admin" ? "#a5b4fc" : "rgba(255,255,255,0.4)",
                }}>
                  {u.avatar ? (
                    <img src={u.avatar} alt={u.username} className="w-full h-full object-cover" />
                  ) : (
                    u.username[0]?.toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-medium text-sm">{u.username}</span>
                    <RoleBadge role={u.role} />
                    {!u.isActive && (
                      <span className="text-xs px-2 py-0.5 rounded-md" style={{
                        background: "rgba(239,68,68,0.08)",
                        border: "1px solid rgba(239,68,68,0.15)",
                        color: "#fca5a5",
                      }}>inactive</span>
                    )}
                  </div>
                  <p className="text-xs truncate mt-0.5" style={{ color: "rgba(255,255,255,0.25)" }}>{u.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.15)" }}>#{u.id}</span>
                <button
                  onClick={() => handleChangeRole(u.id, u.role)}
                  className="text-xs px-3 py-1.5 rounded-lg transition-all"
                  style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}
                >
                  {u.role === "admin" ? "Make user" : "Make admin"}
                </button>
                {u.isActive ? (
                  <button
                    onClick={() => handleDeactivate(u.id)}
                    className="text-xs px-3 py-1.5 rounded-lg transition-all"
                    style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#fca5a5" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.06)"; }}
                  >
                    Deactivate
                  </button>
                ) : (
                  <span className="text-xs px-3 py-1.5 rounded-lg" style={{
                    background: "rgba(239,68,68,0.04)",
                    border: "1px solid rgba(239,68,68,0.1)",
                    color: "rgba(252,165,165,0.4)",
                  }}>Deactivated</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}