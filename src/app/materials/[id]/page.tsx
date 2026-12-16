"use client";
import { useEffect, useState, use } from "react";
import { AppNavbar } from "@/components/Navbar";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface MatchResult {
  id: string; score: number; explanation: string[]; distanceKm?: number;
  organization: { id: string; name: string; type: string; location: string; description: string };
  requirement: { purpose: string; quantityMin: number; quantityMax: number; condition: string; materialType: string };
}

export default function MaterialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [material, setMaterial] = useState<any>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [offering, setOffering] = useState<string | null>(null);
  const [offerSent, setOfferSent] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/materials/${id}`).then((r) => r.json()).then((data) => {
      setMaterial(data.material); setMatches(data.matches || []); setLoading(false);
    }).catch(() => { setError("Failed to load material"); setLoading(false); });
  }, [id]);

  async function runMatching() {
    setMatching(true); setError("");
    try {
      const res = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ materialId: id }) });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Matching failed");
      else { setMatches(data.matches || []); setMaterial((m: any) => (m ? { ...m, status: "MATCHED" } : m)); }
    } catch { setError("Network error"); }
    setMatching(false);
  }

  async function sendOffer(match: MatchResult) {
    setOffering(match.id); setError("");
    try {
      const res = await fetch("/api/offer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        materialId: id, organizationId: match.organization.id, matchId: match.id,
        quantity: material?.intelligence?.quantity,
        message: `Offering ${material?.intelligence?.quantity} ${material?.intelligence?.quantityUnit} of ${material?.intelligence?.materialType} for ${match.requirement.purpose}.`,
      }) });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Offer failed");
      else { setOfferSent(match.id); setMaterial((m: any) => (m ? { ...m, status: "OFFER_SENT" } : m)); }
    } catch { setError("Network error"); }
    setOffering(null);
  }

  if (loading) return (<div className="min-h-screen bg-[#0B0F1A]"><AppNavbar /><div className="flex justify-center py-32"><Loader2 className="w-8 h-8 text-accent animate-spin" /></div></div>);
  if (!material) return (<div className="min-h-screen bg-[#0B0F1A]"><AppNavbar /><p className="text-center py-32 text-foreground-secondary">Material not found</p></div>);

  const intel = material.intelligence;
  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div><p className="text-xs text-foreground-muted tracking-wider mb-1">MATERIAL · {material.passportId}</p><h1 className="font-display text-3xl">{intel.objectType || intel.materialType}</h1></div>
          <div className="flex items-center gap-3">
            <span className={cn("px-3 py-1 rounded text-xs font-medium tracking-wider", material.status === "REUSED" ? "bg-success/20 text-success" : material.status === "OFFER_SENT" || material.status === "ACCEPTED" ? "bg-accent/20 text-accent" : "bg-white/10 text-foreground-secondary")}>{material.status}</span>
            <Link href={`/passports/${material.id}`} className="text-sm text-accent hover:underline">View Passport →</Link>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-6 mb-10">
          {material.imageUrl && <div className="card-float overflow-hidden"><img src={material.imageUrl} alt="Material" className="w-full h-64 object-cover" /></div>}
          <div className="card-float p-6 space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-xs text-foreground-muted">MATERIAL</p><p className="font-medium">{intel.materialType}</p></div>
              <div><p className="text-xs text-foreground-muted">CONDITION</p><p className="font-medium">{intel.condition}</p></div>
              <div><p className="text-xs text-foreground-muted">QUANTITY</p><p className="font-medium">{intel.quantity} {intel.quantityUnit}</p></div>
              <div><p className="text-xs text-foreground-muted">REUSABILITY</p><p className="font-medium text-accent">{intel.reusability}</p></div>
              <div><p className="text-xs text-foreground-muted">CONFIDENCE</p><p className="font-medium">{intel.confidence}%</p></div>
            </div>
            <p className="text-sm text-foreground-secondary pt-2 border-t border-white/5">{intel.observations}</p>
            {material.description && <p className="text-sm text-foreground-secondary pt-2 border-t border-white/5"><span className="text-xs text-foreground-muted">ORIGINAL CONTEXT</span><br />{material.description}</p>}
          </div>
        </div>
        <section className="grid sm:grid-cols-2 gap-6 mb-12">
          <div className="card-float p-6"><h2 className="font-display text-xl mb-4">Material characteristics</h2><ul className="space-y-2 text-sm text-foreground-secondary">{(intel.characteristics?.length ? intel.characteristics : [intel.observations]).map((item: string, i: number) => <li key={i}>• {item}</li>)}</ul></div>
          <div className="card-float p-6"><h2 className="font-display text-xl mb-4">Provenance & passport</h2><p className="text-sm text-foreground-secondary mb-3">Passport ID: <span className="text-white">{material.passportId}</span></p><p className="text-sm text-foreground-secondary mb-4">Lifecycle status: <span className="text-white">{material.status}</span></p><Link href={`/passports/${material.id}`} className="text-sm text-accent hover:underline">Open full Material Passport →</Link></div>
        </section>
        {material.nextLifeSuggestions?.length > 0 && (
          <section className="mb-12"><h2 className="font-display text-2xl mb-4">What could this become?</h2>
            <div className="grid sm:grid-cols-2 gap-4">{material.nextLifeSuggestions.map((s: any, i: number) => (
              <div key={i} className="card-float p-5"><div className="flex justify-between mb-2"><h3 className="font-medium">{s.name}</h3><span className="text-accent text-sm">{s.suitability}%</span></div><p className="text-sm text-foreground-secondary">{s.explanation}</p></div>
            ))}</div>
          </section>
        )}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div><h2 className="font-display text-2xl">Match at Scale</h2><p className="text-sm text-foreground-secondary">Who needs this?</p></div>
            {matches.length === 0 && <button onClick={runMatching} disabled={matching} className="px-4 py-2 rounded-md bg-accent text-[#0B0F1A] text-sm font-semibold hover:bg-accent-hover disabled:opacity-50 flex items-center gap-2">{matching ? <><Loader2 size={16} className="animate-spin" /> Matching…</> : "FIND MATCHES"}</button>}
          </div>
          {error && <p className="mb-4 text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded">{error}</p>}
          {matches.length === 0 && !matching && <p className="text-sm text-foreground-muted card-float p-8 text-center">No matches yet. Click FIND MATCHES to run the deterministic matching engine.</p>}
          <div className="space-y-4">{matches.map((m) => (
            <div key={m.id} className="card-float p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div><h3 className="font-medium text-lg">{m.organization.name}</h3><p className="text-sm text-foreground-secondary">{m.organization.type} · {m.organization.location}</p></div>
                <div className="text-right"><p className="text-2xl font-semibold text-accent">{m.score}%</p><p className="text-xs text-foreground-muted">MATCH</p></div>
              </div>
              <div className="mb-4"><p className="text-xs text-foreground-muted mb-1">REQUIREMENT</p><p className="text-sm">{m.requirement.materialType} · {m.requirement.quantityMin}–{m.requirement.quantityMax} units · {m.requirement.condition} · {m.requirement.purpose}</p>
                {m.distanceKm != null && <p className="text-xs text-foreground-muted mt-1">≈ {m.distanceKm} km</p>}</div>
              <div className="flex flex-wrap gap-2 mb-5">{m.explanation.map((e, i) => (<span key={i} className="text-xs px-2 py-1 rounded bg-white/5 text-foreground-secondary">{e}</span>))}</div>
              {offerSent === m.id ? (<div className="flex items-center gap-2 text-accent text-sm"><CheckCircle2 size={16} /> Offer sent · Material status updated</div>) : (
                <button onClick={() => sendOffer(m)} disabled={!!offering} className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-accent/40 text-accent text-sm hover:bg-accent/10 transition-colors disabled:opacity-50">
                  {offering === m.id ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} SEND OFFER
                </button>
              )}
            </div>
          ))}</div>
        </section>
      </main>
    </div>
  );
}
