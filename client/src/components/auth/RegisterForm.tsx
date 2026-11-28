import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { IAuthAPIService } from "../../api_services/auth/IAuthAPIService";
import { AUTH_MESSAGES } from "../../constants/authMessages";
import { getFieldErrors } from "../../helpers/errorHelpers";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { validateRegisterForm, type ValidationError } from "../../validators/authValidator";

export function RegisterForm({ authApi }: { authApi: IAuthAPIService }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "", fullName: "" });
  const [avatar, setAvatar] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { setError("Image must be under 2MB."); return; }
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(file);
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(""); setSuccessMessage(""); setValidationErrors([]);
    const validationResult = validateRegisterForm(form.username, form.email, form.password, form.confirmPassword);
    if (!validationResult.valid) { setValidationErrors(validationResult.errors); return; }
    setLoading(true);
    try {
      const res = await authApi.register(form.username.trim(), form.email.trim(), form.password, "user", form.fullName.trim() || null, avatar);
      if (!res.success || !res.data) {
        setError(res.message?.includes("zauz") ? AUTH_MESSAGES.REGISTER_ERROR_EXISTS : res.message ?? AUTH_MESSAGES.REGISTER_ERROR_GENERIC);
        return;
      }
      login(res.data);
      setSuccessMessage(AUTH_MESSAGES.REGISTER_SUCCESS);
      setForm({ username: "", email: "", password: "", confirmPassword: "", fullName: "" });
      setAvatar(null);
    } catch { setError(AUTH_MESSAGES.NETWORK_ERROR); }
    finally { setLoading(false); }
  };

  const textFields = [
    { key: "username" as const, label: "Username", type: "text", placeholder: "Choose a unique username" },
    { key: "fullName" as const, label: "Full name", type: "text", placeholder: "Your full name (optional)" },
    { key: "email" as const, label: "Email address", type: "email", placeholder: "your@email.com" },
    { key: "password" as const, label: "Password", type: "password", placeholder: "Min 8 chars, 1 uppercase, 1 number" },
    { key: "confirmPassword" as const, label: "Confirm password", type: "password", placeholder: "Repeat your password" },
  ];

  const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.15)" };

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
        <p className="text-sm" style={{ color: "rgba(99,102,241,0.6)" }}>Create your account</p>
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
        {/* Avatar upload */}
        <div className="flex flex-col items-center gap-3 mb-2">
          <div
            className="w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden cursor-pointer transition-all"
            style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
              border: "1px solid rgba(99,102,241,0.3)",
              boxShadow: "0 0 20px rgba(99,102,241,0.15)",
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            {avatar ? (
              <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl" style={{ color: "rgba(99,102,241,0.6)" }}>+</span>
            )}
          </div>
          <button type="button" onClick={() => fileInputRef.current?.click()}
            className="text-xs transition-all" style={{ color: "rgba(99,102,241,0.5)" }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#a5b4fc"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(99,102,241,0.5)"; }}>
            {avatar ? "Change photo" : "Upload profile photo (optional)"}
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
        </div>

        {textFields.map(({ key, label, type, placeholder }) => (
          <div key={key}>
            <label className="mb-2 block text-xs font-medium uppercase tracking-widest" style={{ color: "rgba(99,102,241,0.6)" }}>
              {label}
            </label>
            <input
              type={type}
              value={form[key]}
              onChange={set(key)}
              className="w-full rounded-xl px-5 py-3.5 text-sm text-white input-glow"
              style={inputStyle}
              placeholder={placeholder}
            />
            {getFieldErrors(key, validationErrors).map((fe) => (
              <p key={fe.message} className="mt-1.5 text-xs text-red-400">{fe.message}</p>
            ))}
          </div>
        ))}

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
              Creating account...
            </span>
          ) : "Create account →"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm" style={{ color: "rgba(255,255,255,0.25)" }}>
        Already have an account?{" "}
        <a href="/login" className="font-medium transition-colors hover:text-indigo-400" style={{ color: "rgba(99,102,241,0.7)" }}>
          Sign in
        </a>
      </p>
    </div>
  );
}