"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { LogOut, Menu, X, Plus } from "lucide-react";

/* PPT theme accent from final slide */
const ACCENT = "#8C98CA";

export function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
        scrolled
          ? "border-b border-white/8"
          : "border-b border-transparent"
      )}
    >
      {/* Glassmorphism layer — frosted glass matching PPT dark industrial atmosphere */}
      <div
        className={cn(
          "absolute inset-0 transition-all duration-500",
          scrolled
            ? "bg-[#0B0F1A]/55 backdrop-blur-xl backdrop-saturate-150"
            : "bg-[#0B0F1A]/25 backdrop-blur-md backdrop-saturate-125"
        )}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 h-17 flex items-center justify-between">
        {/* Wordmark — editorial, restrained, PPT style */}
        <Link
          href="/"
          className="font-display text-[1.05rem] tracking-[0.18em] text-white/95 hover:text-white transition-colors"
        >
          NEXTMATTER
        </Link>

        {/* Minimal public links — only PPT narrative sections */}
        <nav className="hidden md:flex items-center gap-9 text-[0.7rem] tracking-[0.22em] uppercase text-white/45">
          <a href="#problem" className="hover:text-white/90 transition-colors duration-300">
            Problem
          </a>
          <a href="#process" className="hover:text-white/90 transition-colors duration-300">
            Process
          </a>
          <a href="#match" className="hover:text-white/90 transition-colors duration-300">
            Match at Scale
          </a>
          <a href="#intelligence" className="hover:text-white/90 transition-colors duration-300">
            Intelligence
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/auth"
            className="hidden sm:inline-flex text-[0.7rem] tracking-[0.18em] uppercase text-white/50 hover:text-white/90 transition-colors"
          >
            Sign in
          </Link>

          {/* Primary CTA — glass pill with PPT accent */}
          <Link
            href="/auth"
            className="group relative inline-flex items-center px-5 py-2 text-[0.7rem] tracking-[0.2em] uppercase font-medium rounded-full overflow-hidden transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${ACCENT}22, ${ACCENT}11)`,
              border: `1px solid ${ACCENT}55`,
              color: "#E8ECF8",
              boxShadow: `0 0 0 1px ${ACCENT}18, 0 4px 24px -4px ${ACCENT}30`,
            }}
          >
            <span className="relative z-10">Enter NEXTMATTER</span>
            <span
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{ background: `linear-gradient(135deg, ${ACCENT}40, ${ACCENT}18)` }}
            />
          </Link>

          <button
            className="md:hidden relative z-10 p-1.5 text-white/70 hover:text-white"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile glass drawer */}
      {open && (
        <div
          className="md:hidden relative border-t border-white/6"
          style={{
            background: "rgba(11, 15, 26, 0.75)",
            backdropFilter: "blur(20px) saturate(1.4)",
            WebkitBackdropFilter: "blur(20px) saturate(1.4)",
          }}
        >
          <div className="px-6 py-5 flex flex-col gap-4 text-[0.75rem] tracking-[0.18em] uppercase text-white/55">
            <a href="#problem" onClick={() => setOpen(false)} className="hover:text-white">Problem</a>
            <a href="#process" onClick={() => setOpen(false)} className="hover:text-white">Process</a>
            <a href="#match" onClick={() => setOpen(false)} className="hover:text-white">Match at Scale</a>
            <a href="#intelligence" onClick={() => setOpen(false)} className="hover:text-white">Intelligence</a>
            <Link
              href="/auth"
              onClick={() => setOpen(false)}
              className="pt-2 font-medium"
              style={{ color: ACCENT }}
            >
              Enter NEXTMATTER
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function AppNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");

  const links = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/discover", label: "Discover" },
    { href: "/materials", label: "Materials" },
    { href: "/matches", label: "Matches" },
    { href: "/network", label: "Network" },
    { href: "/impact", label: "Impact" },
  ];

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "signout" }),
      });
      if (!response.ok) throw new Error("Sign-out request failed");
      setOpen(false);
      router.replace("/auth");
      router.refresh();
    } catch {
      setSignOutError("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07]">
      {/* Frosted glass shell */}
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(11, 15, 26, 0.65)",
          backdropFilter: "blur(18px) saturate(1.5)",
          WebkitBackdropFilter: "blur(18px) saturate(1.5)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link
            href="/dashboard"
            className="font-display text-[0.95rem] tracking-[0.16em] text-white/95"
          >
            NEXTMATTER
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {links.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "relative text-[0.7rem] tracking-[0.14em] uppercase transition-colors duration-300",
                    active ? "text-white" : "text-white/40 hover:text-white/80"
                  )}
                >
                  {l.label}
                  {active && (
                    <span
                      className="absolute bottom-[-1.15rem] left-0 right-0 h-px"
                      style={{ background: ACCENT, boxShadow: `0 0 8px ${ACCENT}` }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {/* + Discover Material — glass + accent */}
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-[0.7rem] tracking-[0.12em] uppercase font-medium rounded-full transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${ACCENT}35, ${ACCENT}18)`,
              border: `1px solid ${ACCENT}50`,
              color: "#0B0F1A",
              boxShadow: `0 2px 16px -2px ${ACCENT}45`,
            }}
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="hidden sm:inline">Discover Material</span>
          </Link>

          <div className="flex items-center gap-2">
            {signOutError && <p role="alert" className="hidden text-xs text-red-300 sm:block">{signOutError}</p>}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="hidden items-center gap-2 rounded-full border border-white/10 px-3.5 py-1.5 text-[0.7rem] text-white/55 transition hover:border-white/20 hover:text-white disabled:opacity-50 sm:inline-flex"
            >
              <LogOut size={14} />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>

          <button
            className="lg:hidden p-1.5 text-white/70"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="lg:hidden relative border-t border-white/6"
          style={{
            background: "rgba(11, 15, 26, 0.8)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          <div className="px-4 py-3 flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "py-2.5 text-[0.75rem] tracking-[0.12em] uppercase",
                  pathname.startsWith(l.href) ? "text-white" : "text-white/45"
                )}
              >
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex items-center gap-2 py-2.5 text-left text-[0.75rem] tracking-[0.12em] uppercase text-white/45 hover:text-white disabled:opacity-50"
            >
              <LogOut size={15} />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
            {signOutError && <p role="alert" className="text-xs text-red-300">{signOutError}</p>}
          </div>
        </div>
      )}
    </header>
  );
}