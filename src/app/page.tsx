import Link from "next/link";
import { PublicNavbar } from "@/components/Navbar";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0F1A] text-white">
      <PublicNavbar />

      {/* ── SLIDE 1: HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=2000&q=80')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-linear-to-b from-[#0B0F1A]/60 via-[#0B0F1A]/80 to-[#0B0F1A]" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-20">
          <p className="text-sm tracking-[0.35em] uppercase text-white/50 mb-10">
            AI-Powered Material Intelligence
          </p>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[1.05] tracking-tight mb-8">
            EVERY MATERIAL
            <br />
            HAS A NEXT.
            <br />
            LIFE.
          </h1>
          <p className="text-base tracking-[0.2em] text-white/60 mb-3">NEXTMATTER</p>
          <p className="text-xs tracking-[0.25em] text-white/40 mb-14">
            SEE → UNDERSTAND → REIMAGINE → MATCH → REUSE
          </p>
          <Link
            href="/auth"
            className="inline-flex items-center px-8 py-3 text-xs tracking-[0.2em] uppercase font-medium rounded-full border border-white/25 text-white/90 hover:bg-white/5 transition-all"
          >
            Enter NEXTMATTER
          </Link>
        </div>
      </section>

      {/* ── SLIDE 2: SURPLUS / DEMAND ── */}
      <section id="problem" className="py-24 md:py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60">
              <div
                className="h-56 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="p-6">
                <h3 className="font-display text-2xl mb-2">SURPLUS.</h3>
                <p className="text-white/50 text-sm">
                  400 unused tiles • 120 wooden pallets • Leftover steel
                </p>
              </div>
            </div>
            <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60">
              <div
                className="h-56 bg-cover bg-center"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=80')",
                }}
              />
              <div className="p-6">
                <h3 className="font-display text-2xl mb-2">DEMAND.</h3>
                <p className="text-white/50 text-sm">
                  Construction • Furniture • Workshops • Community projects
                </p>
              </div>
            </div>
          </div>

          <div className="text-center max-w-3xl mx-auto">
            <p className="font-display text-3xl md:text-4xl mb-8 leading-snug">
              They don&apos;t know each other.
            </p>
            <div className="inline-block px-5 py-2.5 rounded-md bg-white/4 border border-white/8 text-sm text-white/50 mb-10">
              The materials exist. The demand exists.
            </div>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl tracking-tight">
              THE MISSING LAYER
              <br />
              IS INTELLIGENCE.
            </h2>
          </div>
        </div>
      </section>

      {/* ── SLIDE 3: What if materials were as discoverable… ── */}
      <section
        className="relative py-24 px-6 border-t border-white/6 overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,15,26,0.82), rgba(11,15,26,0.94)), url('https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=2000&q=85')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="font-display text-3xl md:text-5xl mb-16 leading-tight">
            What if materials were as
            <br />
            discoverable as information?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
            <div className="rounded-lg border border-white/8 bg-[#0F172A]/60 p-6 text-left">
              <p className="text-[0.65rem] tracking-[0.2em] text-white/40 mb-1">MATERIAL</p>
              <p className="text-xl font-medium">WOOD</p>
              <p className="text-sm text-white/50">120 UNITS</p>
            </div>
            <div className="rounded-lg border border-white/8 bg-[#0F172A]/60 p-6 text-left">
              <p className="text-[0.65rem] tracking-[0.2em] text-white/40 mb-1">CONDITION</p>
              <p className="text-xl font-medium">GOOD</p>
              <p className="text-sm text-white/50">HIGH REUSABILITY</p>
            </div>
            <div className="rounded-lg border border-white/8 bg-[#0F172A]/60 p-6 text-left">
              <p className="text-[0.65rem] tracking-[0.2em] text-white/40 mb-1">CONFIDENCE</p>
              <p className="text-xl font-medium" style={{ color: "#8C98CA" }}>
                96%
              </p>
              <p className="text-sm text-white/50">AI-DRIVEN ASSESSMENT</p>
            </div>
          </div>

          <h3 className="font-display text-3xl md:text-4xl mb-3">MEET NEXTMATTER</h3>
          <p className="text-white/50">The intelligence layer for physical materials.</p>
        </div>
      </section>

      {/* ── SLIDE 4: SEE → UNDERSTAND → REIMAGINE → MATCH → REUSE ── */}
      <section id="process" className="py-24 md:py-32 px-6 border-t border-white/6">
        <div className="max-w-6xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl text-center mb-16 tracking-tight">
            SEE → UNDERSTAND → REIMAGINE → MATCH → REUSE
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              {
                n: "1",
                title: "SEE",
                desc: "Capture material context with photographic fidelity.",
                image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=700&q=85",
              },
              {
                n: "2",
                title: "UNDERSTAND",
                desc: "AI classifies condition, quantity and reuse potential.",
                image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=85",
              },
              {
                n: "3",
                title: "REIMAGINE",
                desc: "Suggest second-life use cases and upcycling paths.",
                image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=700&q=85",
              },
              {
                n: "4",
                title: "MATCH",
                desc: "Connect surplus to projects and organisations that need it.",
                image: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=700&q=85",
              },
              {
                n: "5",
                title: "REUSE",
                desc: "Enable transaction and logistics for circular flow.",
                image: "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=700&q=85",
              },
            ].map((step) => (
              <div
                key={step.n}
                className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60"
              >
                <div
                  className="h-28 bg-cover bg-center"
                  style={{
                    backgroundImage: `linear-gradient(rgba(11,15,26,0.35), rgba(11,15,26,0.72)), url('${step.image}')`,
                  }}
                />
                <div className="p-5">
                <span
                  className="text-xs font-medium tracking-wider"
                  style={{ color: "#8C98CA" }}
                >
                  {step.n}
                </span>
                <h3 className="font-display text-xl mt-2 mb-2">{step.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SLIDE 5: Material Intelligence, not recycling ── */}
      <section className="py-24 px-6 border-t border-white/6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div
            className="h-72 md:h-96 rounded-lg bg-cover bg-center border border-white/6"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85')",
            }}
          />
          <div>
            <h2 className="font-display text-3xl md:text-4xl mb-6 leading-snug">
              Material Intelligence,
              <br />
              not recycling
            </h2>
            <p className="text-white/55 mb-6 leading-relaxed">
              NEXTMATTER is NOT a recycling app, NOT a waste-management app and NOT a
              generic marketplace. It is MATERIAL INTELLIGENCE — an AI layer that
              understands physical assets and reveals new opportunity.
            </p>
            <div className="inline-block px-4 py-3 rounded-md bg-white/4 border border-white/8 text-sm text-white/50">
              Design emphasises accuracy, provenance and reuse potential over generic
              listings.
            </div>
          </div>
        </div>
      </section>

      {/* ── SLIDE 6: MATCH AT SCALE ── */}
      <section id="match" className="py-24 md:py-32 px-6 border-t border-white/6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div
            className="h-72 md:h-96 rounded-lg bg-cover bg-center border border-white/6 order-2 md:order-1"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?auto=format&fit=crop&w=900&q=80')",
            }}
          />
          <div className="order-1 md:order-2">
            <h2 className="font-display text-3xl md:text-4xl mb-10">MATCH AT SCALE</h2>
            <div className="space-y-8">
              <div>
                <h3
                  className="text-xs tracking-[0.2em] mb-1"
                  style={{ color: "#8C98CA" }}
                >
                  NETWORKED EXCHANGE
                </h3>
                <p className="text-white/50 text-sm">
                  Dynamic matching across organisations and sectors.
                </p>
              </div>
              <div>
                <h3
                  className="text-xs tracking-[0.2em] mb-1"
                  style={{ color: "#8C98CA" }}
                >
                  PROVENANCE & TRUST
                </h3>
                <p className="text-white/50 text-sm">
                  Traceable condition reports and confidence scores.
                </p>
              </div>
              <div>
                <h3
                  className="text-xs tracking-[0.2em] mb-1"
                  style={{ color: "#8C98CA" }}
                >
                  LOGISTICS ENABLEMENT
                </h3>
                <p className="text-white/50 text-sm">
                  Facilitates pick-up, transport and transaction flow.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SLIDE 7: From object to opportunity ── */}
      <section
        className="relative py-24 px-6 border-t border-white/6 overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,15,26,0.86), rgba(11,15,26,0.96)), url('https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2000&q=85')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-5xl mx-auto relative z-10">
          <h2 className="font-display text-3xl md:text-4xl text-center mb-3">
            From object to opportunity
          </h2>
          <p className="text-center text-white/40 text-sm mb-14 tracking-wide">
            PHYSICAL MATERIAL → AI UNDERSTANDING → DIGITAL INTELLIGENCE → NEW OPPORTUNITY
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { n: "01", t: "Scan", d: "Capture imagery and context." },
              { n: "02", t: "Classify", d: "Assess condition, quantity and reuse fit." },
              { n: "03", t: "Index", d: "Convert to searchable digital assets." },
              { n: "04", t: "Match", d: "Intelligent routing to recipients and projects." },
            ].map((s) => (
              <div
                key={s.n}
                className="rounded-lg border border-white/8 bg-[#0F172A]/60 p-5"
              >
                <span className="text-xs tracking-wider" style={{ color: "#8C98CA" }}>
                  {s.n}
                </span>
                <h3 className="font-display text-lg mt-1 mb-1">{s.t}</h3>
                <p className="text-sm text-white/50">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SLIDE 8: DESIGN THAT RESPECTS MATERIALS ── */}
      <section className="py-24 px-6 border-t border-white/6">
        <div className="max-w-6xl mx-auto text-center mb-14">
          <h2 className="font-display text-3xl md:text-4xl mb-4">
            DESIGN THAT RESPECTS MATERIALS
          </h2>
          <p className="text-white/50 max-w-2xl mx-auto text-sm">
            Floating UI cards surface intelligence — condition, suggested reuse,
            transactional options — without losing the tactile story of the material.
          </p>
        </div>
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
          <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60">
            <div
              className="h-56 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=85')",
              }}
            />
            <div className="p-6 text-left">
              <h3 className="font-display text-xl mb-1">Reclaimed Furniture</h3>
              <p className="text-sm text-white/50">
                Materials reimagined into premium products.
              </p>
            </div>
          </div>
          <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60">
            <div
              className="h-56 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80')",
              }}
            />
            <div className="p-6 text-left">
              <h3 className="font-display text-xl mb-1">Community Projects</h3>
              <p className="text-sm text-white/50">
                Affordable materials for local impact.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SLIDE 9: Data & Network Intelligence ── */}
      <section
        id="intelligence"
        className="relative py-24 px-6 border-t border-white/6 overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,15,26,0.84), rgba(11,15,26,0.95)), url('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=2000&q=85')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="font-display text-3xl md:text-4xl mb-4">
            Data & Network Intelligence
          </h2>
          <p className="text-white/50 mb-12 text-sm max-w-2xl mx-auto">
            City-scale visibility of surplus and demand. AI signals optimise routing,
            priority and reuse outcomes.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60 p-5 text-left" style={{ backgroundImage: "linear-gradient(rgba(15,23,42,0.82), rgba(15,23,42,0.94)), url('https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=700&q=80')", backgroundSize: "cover", backgroundPosition: "center" }}>
              <p className="text-xs tracking-[0.2em] mb-1" style={{ color: "#8C98CA" }}>
                SIGNAL
              </p>
              <p className="text-sm text-white/50">Detect high-impact matches.</p>
            </div>
            <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60 p-5 text-left" style={{ backgroundImage: "linear-gradient(rgba(15,23,42,0.82), rgba(15,23,42,0.94)), url('https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=700&q=80')", backgroundSize: "cover", backgroundPosition: "center" }}>
              <p className="text-xs tracking-[0.2em] mb-1" style={{ color: "#8C98CA" }}>
                PRIORITISE
              </p>
              <p className="text-sm text-white/50">
                Rank by reuse value and logistics cost.
              </p>
            </div>
            <div className="rounded-lg overflow-hidden border border-white/8 bg-[#0F172A]/60 p-5 text-left" style={{ backgroundImage: "linear-gradient(rgba(15,23,42,0.82), rgba(15,23,42,0.94)), url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=700&q=80')", backgroundSize: "cover", backgroundPosition: "center" }}>
              <p className="text-xs tracking-[0.2em] mb-1" style={{ color: "#8C98CA" }}>
                DELIVER
              </p>
              <p className="text-sm text-white/50">
                Orchestrate fulfilment and verification.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── SLIDE 10: Closing ── */}
      <section
        className="relative py-32 px-6 border-t border-white/6 overflow-hidden"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,15,26,0.62), rgba(11,15,26,0.9)), url('https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2200&q=85')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="font-display text-4xl md:text-5xl mb-4">NEXTMATTER</h2>
          <p className="text-xl text-white/55 mb-6">
            Material Intelligence & Circular Exchange Platform
          </p>
          <p className="text-white/45 max-w-xl mx-auto mb-10 leading-relaxed">
            We make physical materials discoverable, intelligible and actionable —
            turning surplus into opportunity.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <span className="px-4 py-1.5 rounded-full border border-white/15 text-xs tracking-[0.15em]">
              SEE
            </span>
            <span className="px-4 py-1.5 rounded-full border border-white/15 text-xs tracking-[0.15em]">
              UNDERSTAND
            </span>
            <span className="px-4 py-1.5 rounded-full border border-white/15 text-xs tracking-[0.15em]">
              MATCH
            </span>
          </div>
          <Link
            href="/auth"
            className="inline-flex items-center px-10 py-3.5 text-xs tracking-[0.2em] uppercase font-semibold rounded-full transition-all"
            style={{
              background: "linear-gradient(135deg, #8C98CA55, #8C98CA22)",
              border: "1px solid #8C98CA66",
              color: "#E8ECF8",
            }}
          >
            Enter NEXTMATTER
          </Link>
          <p className="mt-16 font-display text-2xl md:text-3xl text-white/40">
            EVERY MATERIAL HAS A NEXT.
          </p>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-white/6 text-center text-xs text-white/30">
        NEXTMATTER · AI-Powered Material Intelligence
      </footer>
    </div>
  );
}
