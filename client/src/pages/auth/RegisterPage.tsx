import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { RegisterForm } from "../../components/auth/RegisterForm";
import { authApi } from "../../api_services/auth/AuthAPIService";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { MouseTrail } from "../../components/effects/MouseTrail";

export default function LoginPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    navigate(user.role === "admin" ? "/admin" : "/dashboard");
  }, [isAuthenticated, user, navigate]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: "#05060f" }}>
      <MouseTrail />
      {/* Static glows */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(99,102,241,0.25), transparent)",
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 60% 40% at 0% 100%, rgba(139,92,246,0.18), transparent)",
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 50% 30% at 100% 0%, rgba(99,102,241,0.15), transparent)",
      }} />
      {/* Orbiting orbs */}
      <div className="absolute pointer-events-none" style={{
        width: "500px", height: "500px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(99,102,241,0.18), transparent 70%)",
        top: "0", left: "0",
        animation: "orbit 10s linear infinite",
        filter: "blur(40px)",
      }} />
      <div className="absolute pointer-events-none" style={{
        width: "400px", height: "400px", borderRadius: "50%",
        background: "radial-gradient(circle, rgba(139,92,246,0.15), transparent 70%)",
        top: "0", left: "0",
        animation: "orbit-reverse 14s linear infinite",
        filter: "blur(50px)",
      }} />
      <div className="relative z-10 w-full flex justify-center">
        <RegisterForm authApi={authApi} />
      </div>
    </main>
  );
}