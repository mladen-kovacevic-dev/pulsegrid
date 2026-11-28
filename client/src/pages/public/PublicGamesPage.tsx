import { useEffect, useState } from "react";
import { PublicLayout } from "../../components/layout/PublicLayout";
import { Empty, ErrorBox, Spinner } from "../../components/ui/UI";
import { gamesApi } from "../../api_services/games/GameAPIService";
import type { GameDto } from "../../models/games/GameDto";

const genreColors: Record<string, { bg: string; border: string; text: string }> = {
  MOBA: { bg: "rgba(99,102,241,0.1)", border: "rgba(99,102,241,0.2)", text: "#a5b4fc" },
  FPS: { bg: "rgba(239,68,68,0.08)", border: "rgba(239,68,68,0.15)", text: "#fca5a5" },
  RTS: { bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.15)", text: "#6ee7b7" },
  BR: { bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.15)", text: "#fcd34d" },
};

const getGenreStyle = (genre: string | null) => {
  if (!genre) return { bg: "rgba(255,255,255,0.04)", border: "rgba(255,255,255,0.08)", text: "rgba(255,255,255,0.3)" };
  return genreColors[genre.toUpperCase()] ?? { bg: "rgba(139,92,246,0.08)", border: "rgba(139,92,246,0.15)", text: "#c4b5fd" };
};

export default function PublicGamesPage() {
  const [games, setGames] = useState<GameDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const res = await gamesApi.getAll(1, 100);
      if (res.success && res.data) setGames(res.data.items);
      else setError(res.message);
      setLoading(false);
    };
    void load();
  }, []);

  return (
    <PublicLayout>
      <div className="mb-8">
        <p className="text-xs font-mono uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.6)" }}>
          Catalog
        </p>
        <h1 className="text-3xl font-bold gradient-text mb-3">Games</h1>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
          Browse all supported esports titles available on PulseGrid.
        </p>
      </div>

      {error && <div className="mb-4"><ErrorBox message={error} /></div>}

      {loading ? (
        <div className="flex justify-center py-24"><Spinner /></div>
      ) : games.length === 0 ? (
        <Empty message="No games found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {games.map((game, i) => {
            const style = getGenreStyle(game.genre);
            return (
              <div
                key={game.id}
                className="rounded-2xl p-5 card-hover animate-fade-in"
                style={{
                  background: "linear-gradient(135deg, rgba(99,102,241,0.05), rgba(255,255,255,0.01))",
                  border: "1px solid rgba(99,102,241,0.08)",
                  animationDelay: `${i * 0.08}s`,
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{
                    background: style.bg,
                    border: `1px solid ${style.border}`,
                  }}>
                    <span className="text-lg">◈</span>
                  </div>
                  {game.genre && (
                    <span className="text-xs px-2.5 py-1 rounded-lg font-medium" style={{
                      background: style.bg,
                      border: `1px solid ${style.border}`,
                      color: style.text,
                    }}>
                      {game.genre}
                    </span>
                  )}
                </div>
                <h3 className="text-white font-semibold mb-1">{game.name}</h3>
                <p className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.25)" }}>
                  {game.maxPlayersPerTeam} players per team
                </p>
              </div>
            );
          })}
        </div>
      )}
    </PublicLayout>
  );
}