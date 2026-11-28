import { useState, type FormEvent } from "react";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";
import { AUTH_MESSAGES } from "../../constants/authMessages";
import { getFieldErrors } from "../../helpers/errorHelpers";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { validateLoginForm, type ValidationError } from "../../validators/authValidator";

export function LoginForm({ authApi }: { authApi: IAuthAPIService }) {
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(""); setSuccessMessage(""); setValidationErrors([]);
    const validationResult = validateLoginForm(username, password);
    if (!validationResult.valid) { setValidationErrors(validationResult.errors); return; }
    setLoading(true);
    try {
      const res = await authApi.login(username.trim(), password);
      if (!res.success || !res.data) {
        setError(res.message === "Korisnicko ime ili lozinka nisu ispravni"
          ? AUTH_MESSAGES.LOGIN_ERROR_INVALID_CREDENTIALS
          : res.message ?? AUTH_MESSAGES.LOGIN_ERROR_GENERIC);
        return;
      }
      login(res.data);
      setSuccessMessage(AUTH_MESSAGES.LOGIN_SUCCESS);
      setUsername(""); setPassword("");
    } catch { setError(AUTH_MESSAGES.NETWORK_ERROR); }
    finally { setLoading(false); }
  };

  return (
    <div className="w-full max-w-md animate-fade-in">
      <div className="mb-6 text-center">
        <a href="/" className="text-xs transition-all"
          style={{ color: "rgba(99,102,241,0.4)" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#a5b4fc"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(99,102,241,0.4)"; }}>
          ← Back to home
        </a>
      </div>

      <div className="mb-8 text-center">
        <div className="mx-auto mb-5 w-16 h-16 rounded-2xl flex items-center justify-center" style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
          border: "1px solid rgba(99,102,241,0.4)",
          boxShadow: "0 0 30px rgba(99,102,241,0.2), inset 0 1px 0 rgba(255,255,255,0.1)",
        }}>
          <span className="text-2xl font-bold gradient-text-accent">P</span>
        </div>
        <h1 className="text-2xl font-bold gradient-text mb-1">PulseGrid</h1>
        <p className="text-sm" style={{ color: "rgba(99,102,241,0.6)" }}>Sign in to your account</p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/8 px-4 py-3 text-sm text-red-300 flex items-center gap-2 animate-fade-in">
          <span>⚠</span> {error}
        </div>
      )}
      {successMessage && (
        <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/8 px-4 py-3 text-sm text-emerald-300 flex items-center gap-2 animate-fade-in">
          <span>✓</span> {successMessage}
        </div>
      )}

      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.6)" }}>
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl px-5 py-3.5 text-sm text-white input-glow"
            style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.15)", color: "white" }}
            placeholder="Enter your username"
          />
          {getFieldErrors("username", validationErrors).map((fe) => (
            <p key={fe.message} className="mt-1.5 text-xs text-red-400">{fe.message}</p>
          ))}
        </div>

        <div>
          <label className="mb-2 block text-xs font-medium uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.6)" }}>
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl px-5 py-3.5 text-sm text-white input-glow"
            style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.15)" }}
            placeholder="Enter your password"
          />
          {getFieldErrors("password", validationErrors).map((fe) => (
            <p key={fe.message} className="mt-1.5 text-xs text-red-400">{fe.message}</p>
          ))}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-xl py-3.5 text-sm font-semibold text-white disabled:opacity-50"
          style={{
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            border: "1px solid rgba(99,102,241,0.5)",
            boxShadow: "0 0 20px rgba(99,102,241,0.3)",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = "0 0 35px rgba(99,102,241,0.5)";
            e.currentTarget.style.transform = "translateY(-1px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "0 0 20px rgba(99,102,241,0.3)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Signing in...
            </span>
          ) : "Sign in →"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm" style={{ color: "rgba(255,255,255,0.25)" }}>
        Don't have an account?{" "}
        <a href="/register" className="font-medium transition-colors hover:text-indigo-400" style={{ color: "rgba(99,102,241,0.7)" }}>
          Create one
        </a>
      </p>
    </div>
  );
}