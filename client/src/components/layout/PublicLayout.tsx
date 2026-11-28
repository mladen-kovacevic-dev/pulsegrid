import { type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";

const nav = [
  { to: "/", label: "Overview" },
  { to: "/games", label: "Games" },
  { to: "/tournaments", label: "Tournaments" },
  { to: "/login", label: "Login" },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <div className="min-h-screen text-white" style={{ background: "#05060f" }}>
      {/* Header */}
      <header style={{
        borderBottom: "1px solid rgba(99,102,241,0.1)",
        background: "rgba(5,6,15,0.9)",
        backdropFilter: "blur(20px)",
        position: "sticky",
        top: 0,
        zIndex: 50,
      }}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center transition-all group-hover:scale-105" style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
              border: "1px solid rgba(99,102,241,0.3)",
              boxShadow: "0 0 12px rgba(99,102,241,0.2)",
            }}>
              <span className="text-indigo-400 text-sm font-bold">P</span>
            </div>
            <span className="text-sm font-bold gradient-text-accent">PulseGrid</span>
          </NavLink>

          <nav className="flex items-center gap-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `text-xs px-3 py-2 rounded-lg border transition-all duration-200 ${
                    isActive
                      ? "text-white"
                      : "border-transparent hover:border-indigo-500/20"
                  }`
                }
                style={({ isActive }) => isActive ? {
                  background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))",
                  border: "1px solid rgba(99,102,241,0.25)",
                  boxShadow: "0 0 10px rgba(99,102,241,0.1)",
                  color: "white",
                } : { color: "rgba(255,255,255,0.4)" }}
                onMouseEnter={(e) => {
                  if (!e.currentTarget.classList.contains("active")) {
                    e.currentTarget.style.color = "rgba(255,255,255,0.8)";
                    e.currentTarget.style.background = "rgba(99,102,241,0.06)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!e.currentTarget.getAttribute("aria-current")) {
                    e.currentTarget.style.color = "rgba(255,255,255,0.4)";
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Page content with transition */}
      <main
        key={location.pathname}
        className="max-w-6xl mx-auto px-6 py-8 animate-fade-in"
      >
        {children}
      </main>
    </div>
  );
}