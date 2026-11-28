import { Link } from "react-router-dom";
import { PublicLayout } from "../../components/layout/PublicLayout";

export default function PublicHomePage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <div className="relative py-20 text-center mb-16 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(99,102,241,0.12), transparent)",
        }} />
        <div className="relative">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-6 text-xs font-mono" style={{
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.2)",
            color: "rgba(99,102,241,0.8)",
          }}>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 dot-pulse" />
            Esports Tournament Platform
          </div>
          <h1 className="text-5xl font-bold mb-4 tracking-tight">
            <span className="gradient-text">Compete.</span>{" "}
            <span className="gradient-text-accent">Organize.</span>{" "}
            <span className="gradient-text">Win.</span>
          </h1>
          <p className="text-lg mb-10 max-w-lg mx-auto" style={{ color: "rgba(255,255,255,0.35)" }}>
            PulseGrid is a distributed platform for organizing and tracking esports tournaments. Register your team, follow the bracket and claim the trophy.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/tournaments" className="rounded-xl px-6 py-3 text-sm font-semibold text-white"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "1px solid rgba(99,102,241,0.5)",
                boxShadow: "0 0 20px rgba(99,102,241,0.3)",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 35px rgba(99,102,241,0.5)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 20px rgba(99,102,241,0.3)"; e.currentTarget.style.transform = "translateY(0)"; }}>
              Browse tournaments →
            </Link>
            <Link to="/games" className="rounded-xl px-6 py-3 text-sm font-medium"
              style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)", color: "rgba(255,255,255,0.6)" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; e.currentTarget.style.color = "white"; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.15)"; e.currentTarget.style.color = "rgba(255,255,255,0.6)"; }}>
              Game catalog
            </Link>
            <Link to="/register" className="rounded-xl px-6 py-3 text-sm font-medium"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.07)"; e.currentTarget.style.color = "white"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "rgba(255,255,255,0.5)"; }}>
              Sign up free
            </Link>
          </div>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16">
        {[
          { icon: "◈", label: "Games", title: "Game catalog", desc: "Browse all supported esports titles — from MOBA to FPS genres.", delay: "0.2s" },
          { icon: "⚑", label: "Tournaments", title: "Active tournaments", desc: "Track upcoming and active events, register your team and claim the prize.", delay: "0.4s" },
          { icon: "◇", label: "Teams", title: "Team management", desc: "Create a team, invite players and organize your tournament appearances.", delay: "0.6s" },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl p-6 card-hover animate-fade-in" style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
            border: "1px solid rgba(99,102,241,0.1)",
            animationDelay: card.delay,
            opacity: 0,
          }}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{
              background: "rgba(99,102,241,0.1)",
              border: "1px solid rgba(99,102,241,0.2)",
            }}>
              <span className="text-indigo-400 text-lg">{card.icon}</span>
            </div>
            <p className="text-xs font-mono uppercase tracking-widest mb-1" style={{ color: "rgba(99,102,241,0.5)" }}>{card.label}</p>
            <h3 className="text-white font-semibold mb-2">{card.title}</h3>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>{card.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="rounded-2xl p-8 text-center" style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.06))",
        border: "1px solid rgba(99,102,241,0.15)",
        boxShadow: "0 0 40px rgba(99,102,241,0.05)",
      }}>
        <h2 className="text-xl font-bold gradient-text mb-2">Ready to compete?</h2>
        <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.35)" }}>
          Sign up for free and join the PulseGrid community.
        </p>
        <Link to="/register" className="inline-flex rounded-xl px-8 py-3 text-sm font-semibold text-white"
          style={{
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "1px solid rgba(99,102,241,0.5)",
            boxShadow: "0 0 20px rgba(99,102,241,0.3)",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 0 35px rgba(99,102,241,0.5)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "0 0 20px rgba(99,102,241,0.3)"; e.currentTarget.style.transform = "translateY(0)"; }}>
          Create account →
        </Link>
      </div>
    </PublicLayout>
  );
}