"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email: email.trim(),
          password,
          name: mode === "signup" ? name.trim() : undefined,
        }),
      });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Unable to sign in. Please try again.";
        setError(message);
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Unable to reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex flex-col">
      <header className="px-6 h-16 flex items-center"><Link href="/" className="font-display text-lg tracking-wide text-white">NEXTMATTER</Link></header>
      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h1 className="font-display text-3xl mb-2">{mode === "signin" ? "Enter NEXTMATTER" : "Create account"}</h1>
            <p className="text-sm text-foreground-secondary">Material Intelligence platform</p>
          </div>
          <form onSubmit={handleSubmit} className="card-float p-8 space-y-5">
            {mode === "signup" && (
              <div><label htmlFor="auth-name" className="block text-xs text-foreground-muted mb-1.5 tracking-wider">NAME</label>
              <input id="auth-name" type="text" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} required disabled={loading} className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/50" placeholder="Your name" /></div>
            )}
            <div><label htmlFor="auth-email" className="block text-xs text-foreground-muted mb-1.5 tracking-wider">EMAIL</label>
            <input id="auth-email" type="email" autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} required disabled={loading} className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/50" placeholder="you@organization.com" /></div>
            <div><label htmlFor="auth-password" className="block text-xs text-foreground-muted mb-1.5 tracking-wider">PASSWORD</label>
            <input id="auth-password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={mode === "signup" ? 8 : undefined} maxLength={128} disabled={loading} className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/50" placeholder="At least 8 characters" /></div>
            {error && <p role="alert" className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded">{error}</p>}
            <button type="submit" disabled={loading} className="w-full py-3 rounded-md bg-accent text-[#0B0F1A] font-semibold text-sm hover:bg-accent-hover transition-colors disabled:opacity-50">{loading ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
          </form>
          <p className="text-center text-sm text-foreground-secondary mt-6">
            {mode === "signin" ? <>No account? <button type="button" disabled={loading} onClick={() => { setError(""); setMode("signup"); }} className="text-accent hover:underline disabled:opacity-50">Sign up</button></> : <>Already have an account? <button type="button" disabled={loading} onClick={() => { setError(""); setMode("signin"); }} className="text-accent hover:underline disabled:opacity-50">Sign in</button></>}
          </p>
        </div>
      </main>
    </div>
  );
}
