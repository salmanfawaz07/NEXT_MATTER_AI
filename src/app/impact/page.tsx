import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getImpactMetrics, getMaterials } from "@/lib/db";
import { AppNavbar } from "@/components/Navbar";

export default async function ImpactPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  const impact = await getImpactMetrics();
  const materials = await getMaterials(session.userId);
  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl mb-2">Impact</h1>
        <p className="text-sm text-foreground-secondary mb-10">Metrics derived from actual material records</p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-12">
          {[
            { label: "Materials Reused", value: impact.materialsReused },
            { label: "Materials Diverted", value: impact.materialsDiverted },
            { label: "Successful Matches", value: impact.successfulMatches },
            { label: "Organizations Connected", value: impact.organizationsConnected },
            { label: "Estimated Value Recovered", value: `$${impact.estimatedValueRecovered}`, note: "ESTIMATED" },
            { label: "Your Materials", value: materials.length },
          ].map((s) => (
            <div key={s.label} className="card-float p-6">
              <p className="text-3xl font-semibold mb-1">{s.value}</p>
              <p className="text-xs text-foreground-muted tracking-wider">{s.label}</p>
              {"note" in s && s.note && <p className="text-[10px] text-foreground-muted mt-2">{s.note}</p>}
            </div>
          ))}
        </div>
        <p className="text-xs text-foreground-muted">Impact figures update automatically as materials move through the lifecycle: AVAILABLE → MATCHED → OFFER SENT → ACCEPTED → REUSED.</p>
      </main>
    </div>
  );
}
