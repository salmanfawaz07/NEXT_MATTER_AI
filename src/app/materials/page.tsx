import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getMaterials } from "@/lib/db";
import { AppNavbar } from "@/components/Navbar";

export default async function MaterialsPage() {
  const session = await getSession();
  if (!session) redirect("/auth");
  const materials = await getMaterials(session.userId);
  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-3xl mb-8">Materials</h1>
        {materials.length === 0 ? (
          <div className="card-float p-12 text-center text-foreground-secondary">No materials yet. <Link href="/discover" className="text-accent hover:underline">Discover one</Link></div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {materials.map((m) => (
              <Link key={m.id} href={`/materials/${m.id}`} className="card-float overflow-hidden hover:border-white/20 transition-colors">
                {m.imageUrl && <img src={m.imageUrl} alt="" className="w-full h-40 object-cover" />}
                <div className="p-5"><p className="font-medium mb-1">{m.intelligence.objectType}</p><p className="text-sm text-foreground-secondary mb-2">{m.intelligence.materialType} · {m.intelligence.quantity} {m.intelligence.quantityUnit}</p>
                <div className="flex items-center justify-between text-xs"><span className="text-foreground-muted">{m.passportId}</span><span className="text-accent">{m.status}</span></div></div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
