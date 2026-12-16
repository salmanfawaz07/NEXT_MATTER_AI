"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, LoaderCircle, ShieldCheck } from "lucide-react";

type AuthMode = "signin" | "signup";

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-[#A6C54B]/70 focus:ring-2 focus:ring-[#A6C54B]/15 disabled:opacity-50";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const isSignup = mode === "signup";

  function changeMode(nextMode: AuthMode) {
    if (loading) return;
    setMode(nextMode);
    setError("");
    setPassword("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email: email.trim(),
          password,
          name: isSignup ? name.trim() : undefined,
        }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "We couldn't complete your request. Please try again.";
        setError(message);
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Can't connect to NEXTMATTER right now. Check that the app is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080B12] text-white lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-white/[0.06] bg-[#0B0F1A] px-12 py-10 lg:flex xl:px-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_30%,rgba(166,197,75,0.12),transparent_48%)]" />
        <div className="absolute -bottom-48 -left-24 h-[32rem] w-[32rem] rounded-full border border-white/[0.04]" />
        <div className="absolute -bottom-32 -left-8 h-[24rem] w-[24rem] rounded-full border border-white/[0.06]" />

        <Link href="/" className="relative inline-flex w-fit items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#A6C54B]/25 bg-[#A6C54B]/10 text-[#B9D767]">
            <Leaf size={19} />
          </span>
          <span className="text-sm font-semibold tracking-[0.2em]">NEXTMATTER</span>
        </Link>

        <div className="relative max-w-xl py-16">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.28em] text-[#B9D767]">
            Material intelligence
          </p>
          <h1 className="font-display text-5xl leading-[1.12] tracking-tight xl:text-6xl">
            Every material
            <br />
            has a <span className="text-[#B9D767]">next life.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/55">
            Find the right next use for surplus materials. Connect with organizations ready to put them to work.
          </p>

          <div className="mt-12 grid gap-4 text-sm text-white/70">
            {["Understand what you have", "Discover better-fit opportunities", "Track impact from one place"].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#A6C54B]/10 text-[#B9D767]">
                  <ArrowRight size={13} />
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-white/35">A better next starts with what we already have.</p>
      </aside>

      <section className="flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-10 xl:px-20">
        <header className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/55 transition hover:text-white">
            <ArrowLeft size={16} />
            Back to home
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-white/70 lg:hidden">
            <Leaf size={16} className="text-[#B9D767]" />
            NEXTMATTER
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[440px]">
            <div className="mb-8">
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.22em] text-[#B9D767]">
                {isSignup ? "Join the network" : "Welcome back"}
              </p>
              <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
                {isSignup ? "Create your account" : "Sign in to NEXTMATTER"}
              </h2>
              <p className="mt-3 text-sm leading-6 text-white/50">
                {isSignup
                  ? "Start finding new possibilities for the materials you have."
                  : "Continue turning surplus into opportunity."}
              </p>
            </div>

            <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[0.08] bg-white/[0.025] p-1" role="tablist" aria-label="Account access">
              <button
                type="button"
                role="tab"
                aria-selected={!isSignup}
                onClick={() => changeMode("signin")}
                disabled={loading}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  !isSignup ? "bg-white/[0.09] text-white shadow-sm" : "text-white/45 hover:text-white/75"
                }`}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignup}
                onClick={() => changeMode("signup")}
                disabled={loading}
                className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                  isSignup ? "bg-white/[0.09] text-white shadow-sm" : "text-white/45 hover:text-white/75"
                }`}
              >
                Create account
              </button>
            </div>

            <form id="auth-form" onSubmit={handleSubmit} className="space-y-5">
              {isSignup && (
                <div>
                  <label htmlFor="auth-name" className="mb-2 block text-sm font-medium text-white/75">
                    Full name
                  </label>
                  <input
                    id="auth-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    disabled={loading}
                    className={inputClassName}
                    placeholder="Your name"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-2 block text-sm font-medium text-white/75">
                  Email address
                </label>
                <input
                  id="auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  disabled={loading}
                  className={inputClassName}
                  placeholder="you@organization.com"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="auth-password" className="text-sm font-medium text-white/75">
                    Password
                  </label>
                  {isSignup && <span className="text-xs text-white/35">At least 8 characters</span>}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    minLength={isSignup ? 8 : undefined}
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    disabled={loading}
                    className={`${inputClassName} pr-12`}
                    placeholder={isSignup ? "Create a password" : "Enter your password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    disabled={loading}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-white/40 transition hover:text-white/80 disabled:opacity-50"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.08] px-4 py-3 text-sm text-red-200">
                  <p>{error}</p>
                  {isSignup && /already registered/i.test(error) && (
                    <button
                      type="button"
                      onClick={() => changeMode("signin")}
                      className="mt-2 font-semibold underline underline-offset-4"
                    >
                      Sign in instead
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#A6C54B] px-5 py-3.5 text-sm font-semibold text-[#10140A] transition hover:bg-[#B9D767] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4E89B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080B12] disabled:cursor-wait disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    {isSignup ? "Creating your account..." : "Signing you in..."}
                  </>
                ) : (
                  <>
                    {isSignup ? "Create account" : "Sign in"}
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] px-4 py-3.5">
              <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#B9D767]" />
              <p className="text-xs leading-5 text-white/45">
                Your password is protected. We never store it as readable text.
              </p>
            </div>

            <p className="mt-7 text-center text-sm text-white/45">
              {isSignup ? "Already have an account?" : "New to NEXTMATTER?"}{" "}
              <button
                type="button"
                onClick={() => changeMode(isSignup ? "signin" : "signup")}
                disabled={loading}
                className="font-medium text-[#B9D767] transition hover:text-[#D4E89B] disabled:opacity-50"
              >
                {isSignup ? "Sign in" : "Create an account"}
              </button>
            </p>
          </div>
        </div>

        <footer className="text-center text-xs text-white/30">
          By continuing, you agree to use NEXTMATTER responsibly.
        </footer>
      </section>
    </main>
  );
}
