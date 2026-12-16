import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getMaterials } from "@/lib/db";
import { AppNavbar } from "@/components/Navbar";

export default async function PassportsPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  const materials = await getMaterials(session.userId);
  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl mb-8">Material Passports</h1>
        {materials.length === 0 ? (
          <p className="text-foreground-secondary card-float p-8 text-center">No passports yet. Discover a material first.</p>
        ) : (
          <div className="space-y-3">
            {materials.map((m) => (
              <Link key={m.id} href={`/passports/${m.id}`} className="card-float p-5 flex items-center justify-between hover:border-white/20 transition-colors">
                <div><p className="font-medium text-sm">{m.passportId}</p><p className="text-xs text-foreground-secondary">{m.intelligence.objectType} · {m.intelligence.materialType}</p></div>
                <span className="text-xs text-accent">{m.status}</span>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
