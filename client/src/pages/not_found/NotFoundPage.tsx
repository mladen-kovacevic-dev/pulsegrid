import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden" style={{ background: "#05060f" }}>
      {/* Background glows */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(99,102,241,0.08), transparent)",
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 40% 30% at 20% 80%, rgba(139,92,246,0.06), transparent)",
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 40% 30% at 80% 20%, rgba(99,102,241,0.06), transparent)",
      }} />

      <div className="text-center animate-fade-in relative z-10">
        <p className="font-mono font-bold gradient-text-accent" style={{ fontSize: "8rem", lineHeight: 1, opacity: 0.15 }}>404</p>
        <h1 className="text-xl font-semibold gradient-text mt-2 mb-2">Page not found</h1>
        <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.25)" }}>
          The page you are looking for does not exist.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="text-sm px-4 py-2 rounded-xl transition-all"
            style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.15)", color: "#a5b4fc" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; }}>
            ← Back to home
          </Link>
          <Link to="/login" className="text-sm px-4 py-2 rounded-xl transition-all"
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.4)" }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}>
            Sign in
          </Link>
        </div>
      </div>
    </main>
  );
}