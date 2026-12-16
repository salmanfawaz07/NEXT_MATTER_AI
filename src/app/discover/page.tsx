"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { AppNavbar } from "@/components/Navbar";
import { Upload, Loader2, Check, ArrowRight } from "lucide-react";
import type { MaterialIntelligence, NextLifeSuggestion, Material } from "@/types";
import { cn } from "@/lib/utils";

type Stage = "upload" | "analyzing" | "intelligence" | "nextlife";

export default function DiscoverPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>("upload");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [intelligence, setIntelligence] = useState<MaterialIntelligence | null>(null);
  const [suggestions, setSuggestions] = useState<NextLifeSuggestion[]>([]);
  const [material, setMaterial] = useState<Material | null>(null);

  function onFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f); setPreview(URL.createObjectURL(f)); setError("");
  }

  async function analyze() {
    if (!file) { setError("Please upload an image of the material."); return; }
    setStage("analyzing"); setError("");
    try {
      const form = new FormData();
      form.append("image", file);
      if (description) form.append("description", description);
      const res = await fetch("/api/analyze-material", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Analysis failed"); setStage("upload"); return; }
      setIntelligence(data.intelligence);
      setSuggestions(data.nextLifeSuggestions || []);
      setMaterial(data.material);
      setStage("intelligence");
    } catch { setError("Network error during analysis"); setStage("upload"); }
  }

  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-center gap-2 sm:gap-4 mb-12 text-xs tracking-wider text-foreground-muted">
          {["SEE", "UNDERSTAND", "REIMAGINE", "MATCH", "REUSE"].map((s, i) => {
            const active = (stage === "upload" && i === 0) || (stage === "analyzing" && i <= 1) || (stage === "intelligence" && i <= 1) || (stage === "nextlife" && i <= 2);
            return (<div key={s} className="flex items-center gap-2 sm:gap-4"><span className={cn(active ? "text-accent" : "")}>{s}</span>{i < 4 && <span className="text-white/20">→</span>}</div>);
          })}
        </div>

        {stage === "upload" && (
          <div className="max-w-xl mx-auto">
            <h1 className="font-display text-3xl md:text-4xl text-center mb-3">Discover Material</h1>
            <p className="text-center text-foreground-secondary text-sm mb-10">Upload a photograph of surplus material. AI will understand what it is and what it could become.</p>
            <div onClick={() => fileRef.current?.click()} className={cn("card-float border-dashed border-2 border-white/15 hover:border-accent/40 transition-colors cursor-pointer p-12 flex flex-col items-center justify-center min-h-[280px]", preview && "border-solid")}>
              {preview ? <img src={preview} alt="Material preview" className="max-h-56 rounded object-contain mb-4" /> : (<><Upload className="w-10 h-10 text-foreground-muted mb-4" /><p className="text-sm text-foreground-secondary mb-1">Upload a photograph of surplus material</p><p className="text-xs text-foreground-muted">Wood · Metal · Plastic · Fabric · Furniture · Construction · Packaging</p></>)}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileSelect} />
            </div>
            <div className="mt-6"><label className="block text-xs text-foreground-muted mb-1.5 tracking-wider">OPTIONAL DESCRIPTION</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="e.g. 120 wooden industrial pallets, good condition" className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2.5 text-sm text-white focus:outline-none focus:border-accent/50 resize-none" /></div>
            {error && <p className="mt-4 text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded">{error}</p>}
            <button onClick={analyze} disabled={!file} className="mt-6 w-full py-3.5 rounded-md bg-accent text-[#0B0F1A] font-semibold text-sm hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed">ANALYZE MATERIAL</button>
          </div>
        )}

        {stage === "analyzing" && (
          <div className="max-w-md mx-auto text-center py-24">
            <Loader2 className="w-10 h-10 text-accent animate-spin mx-auto mb-6" />
            <h2 className="font-display text-2xl mb-2">SEE → UNDERSTAND</h2>
            <p className="text-sm text-foreground-secondary">AI is analyzing material type, condition, quantity and reuse potential…</p>
          </div>
        )}

        {stage === "intelligence" && intelligence && (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10"><p className="text-xs tracking-widest text-accent mb-2">AI MATERIAL INTELLIGENCE</p><h2 className="font-display text-3xl">UNDERSTAND</h2></div>
            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              {preview && <div className="card-float overflow-hidden"><img src={preview} alt="Material" className="w-full h-56 object-cover" /></div>}
              <div className="card-float p-6 space-y-4">
                <div><p className="text-xs text-foreground-muted tracking-wider">MATERIAL</p><p className="text-xl font-medium">{intelligence.materialType}</p></div>
                <div><p className="text-xs text-foreground-muted tracking-wider">OBJECT</p><p className="text-lg">{intelligence.objectType}</p></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><p className="text-xs text-foreground-muted tracking-wider">CONDITION</p><p className="font-medium">{intelligence.condition}</p></div>
                  <div><p className="text-xs text-foreground-muted tracking-wider">QUANTITY</p><p className="font-medium">{intelligence.quantity} {intelligence.quantityUnit}</p></div>
                  <div><p className="text-xs text-foreground-muted tracking-wider">REUSABILITY</p><p className="font-medium text-accent">{intelligence.reusability}</p></div>
                  <div><p className="text-xs text-foreground-muted tracking-wider">CONFIDENCE</p><p className="font-medium">{intelligence.confidence}%</p></div>
                </div>
              </div>
            </div>
            <div className="card-float p-6 mb-6">
              <p className="text-xs text-foreground-muted tracking-wider mb-2">VISIBLE DAMAGE</p><p className="text-sm mb-4">{intelligence.visibleDamage}</p>
              <p className="text-xs text-foreground-muted tracking-wider mb-2">OBSERVATIONS</p><p className="text-sm text-foreground-secondary leading-relaxed">{intelligence.observations}</p>
            </div>
            <button onClick={() => setStage("nextlife")} className="w-full py-3.5 rounded-md bg-accent text-[#0B0F1A] font-semibold text-sm hover:bg-accent-hover transition-colors flex items-center justify-center gap-2"><Check size={18} /> CONFIRM MATERIAL</button>
          </div>
        )}

        {stage === "nextlife" && (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10"><p className="text-xs tracking-widest text-accent mb-2">NEXT LIFE ENGINE</p><h2 className="font-display text-3xl mb-2">WHAT COULD THIS BECOME?</h2><p className="text-sm text-foreground-secondary">AI-GENERATED SUGGESTIONS · Not guaranteed outcomes</p></div>
            <div className="space-y-4 mb-10">
              {suggestions.map((s, i) => (
                <div key={i} className="card-float p-6">
                  <div className="flex items-start justify-between gap-4 mb-3"><h3 className="font-display text-xl">{s.name}</h3><span className="text-sm text-accent font-medium whitespace-nowrap">{s.suitability}% suitability</span></div>
                  <p className="text-sm text-foreground-secondary mb-3 leading-relaxed">{s.explanation}</p>
                  <div className="grid sm:grid-cols-3 gap-3 text-xs">
                    <div><p className="text-foreground-muted mb-0.5">TRANSFORMATION</p><p>{s.transformation}</p></div>
                    <div><p className="text-foreground-muted mb-0.5">RECIPIENT</p><p>{s.recipientType}</p></div>
                    <div><p className="text-foreground-muted mb-0.5">ADVANTAGE</p><p>{s.advantages}</p></div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => material && router.push(`/materials/${material.id}`)} className="w-full py-3.5 rounded-md bg-accent text-[#0B0F1A] font-semibold text-sm hover:bg-accent-hover transition-colors flex items-center justify-center gap-2">FIND MATCHES <ArrowRight size={18} /></button>
          </div>
        )}
      </main>
    </div>
  );
}
