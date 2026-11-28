import { useEffect, useRef, useState } from "react";
import { ErrorBox, PageHeader, SuccessBox } from "../../components/ui/UI";
import { useAuth } from "../../hooks/auth/useAuthHook";
import { usersApi } from "../../api_services/users/UsersAPIService";

export default function ProfilePage() {
    const { user, updateUser, updateAvatar } = useAuth();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [avatar, setAvatar] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!user) return;
        const load = async () => {
            const res = await usersApi.getById(user.id);
            if (res.success && res.data) {
                setUsername(res.data.username ?? "");
                setEmail(res.data.email ?? "");
                setFullName(res.data.fullName ?? "");
                setAvatar(res.data.avatar ?? null);
            }
        };
        void load();
    }, [user?.id]);

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { setError("Image must be under 2MB."); return; }
        const reader = new FileReader();
        reader.onload = () => setAvatar(reader.result as string);
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(""); setSuccess("");
        if (!username.trim()) { setError("Username is required."); return; }
        if (!email.trim()) { setError("Email is required."); return; }
        setLoading(true);
        const res = await usersApi.updateMe({
            username: username.trim(),
            email: email.trim(),
            fullName: fullName.trim() || null,
            avatar: avatar ?? null,
        });
        setLoading(false);
        if (!res.success) { setError(res.message); return; }
        setSuccess("Profile updated successfully.");
        updateUser(username.trim());
        updateAvatar(avatar);
    };

    const inputClass = "w-full rounded-xl px-4 py-3 text-sm text-white outline-none transition-all";
    const inputStyle = { background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.12)" };

    return (
        <div className="animate-fade-in flex justify-center">
            <div className="w-full max-w-xl">
                <PageHeader eyebrow="User" title="Profile Settings" />

                {/* Avatar + info header */}
                <div className="relative rounded-2xl p-8 mb-6 overflow-hidden" style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.06))",
                    border: "1px solid rgba(99,102,241,0.2)",
                }}>
                    <div className="absolute inset-0 pointer-events-none" style={{
                        background: "radial-gradient(ellipse 80% 60% at 100% 0%, rgba(99,102,241,0.15), transparent)",
                    }} />
                    <div className="absolute inset-0 pointer-events-none" style={{
                        backgroundImage: "linear-gradient(rgba(99,102,241,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.03) 1px, transparent 1px)",
                        backgroundSize: "30px 30px",
                    }} />
                    <div className="relative flex items-center gap-6">
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div
                                className="w-24 h-24 rounded-2xl flex items-center justify-center overflow-hidden cursor-pointer"
                                style={{
                                    background: "linear-gradient(135deg, rgba(99,102,241,0.4), rgba(139,92,246,0.3))",
                                    border: "1px solid rgba(99,102,241,0.4)",
                                    boxShadow: "0 0 30px rgba(99,102,241,0.2)",
                                }}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {avatar ? (
                                    <img src={avatar} alt="avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-4xl font-bold" style={{ color: "#a5b4fc" }}>
                                        {username?.[0]?.toUpperCase() || user?.username?.[0]?.toUpperCase()}
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-2 -right-2 w-7 h-7 rounded-lg flex items-center justify-center text-xs transition-all"
                                style={{
                                    background: "rgba(99,102,241,0.3)",
                                    border: "1px solid rgba(99,102,241,0.4)",
                                    color: "#a5b4fc",
                                }}
                            >
                                ✎
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleAvatarChange}
                            />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold gradient-text mb-1">{username || user?.username}</h2>
                            {fullName && <p className="text-sm mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>{fullName}</p>}
                            <span className="text-xs font-mono px-2.5 py-1 rounded-lg" style={{
                                background: "rgba(99,102,241,0.1)",
                                border: "1px solid rgba(99,102,241,0.2)",
                                color: "#a5b4fc",
                            }}>
                                {user?.role}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="rounded-2xl p-6" style={{
                    background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(255,255,255,0.01))",
                    border: "1px solid rgba(99,102,241,0.12)",
                }}>
                    <p className="text-xs font-mono uppercase tracking-widest mb-5" style={{ color: "rgba(99,102,241,0.5)" }}>
                        Edit profile
                    </p>

                    {error && <div className="mb-4"><ErrorBox message={error} /></div>}
                    {success && <div className="mb-4"><SuccessBox message={success} /></div>}

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>
                                Username
                            </label>
                            <input value={username} onChange={(e) => setUsername(e.target.value)}
                                className={inputClass} style={inputStyle} placeholder="Your username" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>
                                Full name
                            </label>
                            <input value={fullName} onChange={(e) => setFullName(e.target.value)}
                                className={inputClass} style={inputStyle} placeholder="Your full name (optional)" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium uppercase tracking-widest mb-2" style={{ color: "rgba(99,102,241,0.5)" }}>
                                Email
                            </label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                                className={inputClass} style={inputStyle} placeholder="Your email" />
                        </div>
                        <button type="submit" disabled={loading}
                            className="rounded-xl py-3 text-sm font-medium text-white transition-all btn-glow disabled:opacity-50"
                            style={{
                                background: "linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.2))",
                                border: "1px solid rgba(99,102,241,0.3)",
                            }}>
                            {loading ? "Saving..." : "Save changes →"}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}