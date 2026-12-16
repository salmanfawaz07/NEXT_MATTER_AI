import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getMaterials, getImpactMetrics, getMatches, getOffers } from "@/lib/db";
import { AppNavbar } from "@/components/Navbar";
import { Plus } from "lucide-react";
import { MaterialDashboardCard } from "@/components/MaterialDashboardCard";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  const materials = await getMaterials(session.userId);
  const impact = await getImpactMetrics();
  const allMatches = await getMatches();
  const offers = await getOffers();
  const myMatches = allMatches.filter((m) => materials.some((mat) => mat.id === m.materialId));
  const myOffers = offers.filter((o) => materials.some((mat) => mat.id === o.materialId));

  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div><p className="text-sm text-foreground-secondary mb-1">Welcome, {session.name}</p><h1 className="font-display text-3xl md:text-4xl">Material Operating System</h1></div>
          <Link href="/discover" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent text-[#0B0F1A] font-semibold text-sm hover:bg-accent-hover"><Plus size={18} /> Discover Material</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[{ label: "Materials", value: materials.length }, { label: "Matches", value: myMatches.length }, { label: "Offers", value: myOffers.length }, { label: "Reused", value: impact.materialsReused }].map((s) => (
            <div key={s.label} className="card-float p-5"><p className="text-2xl font-semibold">{s.value}</p><p className="text-xs text-foreground-muted tracking-wider mt-1">{s.label}</p></div>
          ))}
        </div>
        <section>
          <div className="flex items-center justify-between mb-4"><h2 className="font-display text-xl">Your Materials</h2><Link href="/materials" className="text-sm text-accent hover:underline">View all</Link></div>
          {materials.length === 0 ? (
            <div className="card-float p-12 text-center"><p className="text-foreground-secondary mb-4">No materials yet. Start by discovering surplus material.</p>
            <Link href="/discover" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-accent text-[#0B0F1A] font-semibold text-sm"><Plus size={16} /> Discover Material</Link></div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {materials.slice(0, 6).map((m) => (
                <MaterialDashboardCard key={m.id} material={m} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
