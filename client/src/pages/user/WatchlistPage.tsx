import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Empty, ErrorBox, PageHeader, Spinner, StatusBadge, SuccessBox } from "../../components/ui/UI";
import { watchlistApi } from "../../api_services/watchlist/WatchlistAPIService";
import type { WatchlistItemDto } from "../../models/watchlist/WatchlistItemDto";

export default function WatchlistPage() {
  const [items, setItems] = useState<WatchlistItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    setError("");
    setLoading(true);
    const res = await watchlistApi.getMine();
    if (res.success && res.data) setItems(res.data);
    else setError(res.message);
    setLoading(false);
  };

  const location = useLocation();
  useEffect(() => {
    void load();
  }, [location.key]);

  const remove = async (tournamentId: number) => {
    setError(""); setSuccess("");
    const res = await watchlistApi.remove(tournamentId);
    if (!res.success) { setError(res.message); return; }
    setSuccess("Tournament removed from watchlist.");
    setItems((current) => current.filter((item) => item.tournamentId !== tournamentId));
  };

  return (
    <div className="animate-fade-in">
      <PageHeader eyebrow="User" title="Watchlist" />
      {error && <div className="mb-4"><ErrorBox message={error} /></div>}
      {success && <div className="mb-4"><SuccessBox message={success} /></div>}

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : items.length === 0 ? (
        <Empty message="No watched tournaments yet" />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item, i) => (
            <div key={item.tournamentId} className="rounded-2xl p-5 card-hover animate-fade-in"
              style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.04), rgba(255,255,255,0.01))",
                border: "1px solid rgba(99,102,241,0.08)",
                animationDelay: `${i * 0.08}s`,
              }}>
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-white font-semibold">{item.tournamentName}</h3>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="flex gap-4 flex-wrap">
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
                      {item.format?.replace("_", " ")}
                    </span>
                    <span className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
                      {new Date(item.startDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/user/tournaments/${item.tournamentId}`}
                    className="text-xs px-4 py-2 rounded-lg transition-all"
                    style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", color: "#a5b4fc" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.2)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.1)"; }}
                  >
                    View details →
                  </Link>
                  <button
                    onClick={() => remove(item.tournamentId)}
                    className="text-xs px-4 py-2 rounded-lg transition-all"
                    style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", color: "#fca5a5" }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.06)"; }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}