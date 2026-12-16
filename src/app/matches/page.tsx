import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getMaterials, getMatches, getOrganizations, getRequirements } from "@/lib/db";
import { AppNavbar } from "@/components/Navbar";

export default async function MatchesPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  const materials = await getMaterials(session.userId);
  const allMatches = await getMatches();
  const orgs = await getOrganizations();
  const reqs = await getRequirements();
  const myMatches = allMatches
    .filter((m) => materials.some((mat) => mat.id === m.materialId))
    .map((m) => ({ ...m, material: materials.find((mat) => mat.id === m.materialId), organization: orgs.find((o) => o.id === m.organizationId), requirement: reqs.find((r) => r.id === m.requirementId) }))
    .sort((a, b) => b.score - a.score);
  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl mb-2">Matches</h1>
        <p className="text-sm text-foreground-secondary mb-8">Deterministic Match at Scale results</p>
        {myMatches.length === 0 ? (
          <div className="card-float p-12 text-center text-foreground-secondary">No matches yet. Analyze a material and run matching.</div>
        ) : (
          <div className="space-y-4">
            {myMatches.map((m) => (
              <Link key={m.id} href={`/materials/${m.materialId}`} className="card-float p-6 block hover:border-white/20 transition-colors">
                <div className="flex flex-wrap justify-between gap-4 mb-3">
                  <div><p className="font-medium">{m.organization?.name}</p><p className="text-sm text-foreground-secondary">{m.material?.intelligence.objectType} → {m.requirement?.purpose}</p></div>
                  <p className="text-2xl font-semibold text-accent">{m.score}%</p>
                </div>
                <div className="flex flex-wrap gap-2">{m.explanation.map((e, i) => (<span key={i} className="text-xs px-2 py-1 rounded bg-white/5 text-foreground-secondary">{e}</span>))}</div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
