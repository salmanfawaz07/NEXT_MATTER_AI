import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { getMaterial, getPassport, getOrganization, getOffers } from "@/lib/db";
import { AppNavbar } from "@/components/Navbar";
import { formatDate } from "@/lib/utils";

export default async function PassportPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) redirect("/auth");
  const { id } = await params;
  const material = await getMaterial(id);
  if (!material || material.userId !== session.userId) {
    return (<div className="min-h-screen bg-[#0B0F1A]"><AppNavbar /><p className="text-center py-32 text-foreground-secondary">Passport not found</p></div>);
  }
  const passport = await getPassport(id);
  const offers = await getOffers(id);
  const accepted = offers.find((o) => o.status === "ACCEPTED" || o.status === "COMPLETED");
  let orgName = "";
  if (accepted) { const org = await getOrganization(accepted.organizationId); orgName = org?.name || ""; }
  const intel = material.intelligence;
  return (
    <div className="min-h-screen bg-[#0B0F1A]">
      <AppNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs tracking-widest text-accent mb-2">NEXTMATTER MATERIAL PASSPORT</p>
        <h1 className="font-display text-3xl mb-1">{material.passportId}</h1>
        <p className="text-foreground-secondary text-sm mb-10">Digital record of material journey</p>
        <div className="card-float p-8 mb-8 space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-xs text-foreground-muted tracking-wider">MATERIAL</p><p className="font-medium">{intel.objectType}</p></div>
            <div><p className="text-xs text-foreground-muted tracking-wider">TYPE</p><p className="font-medium">{intel.materialType}</p></div>
            <div><p className="text-xs text-foreground-muted tracking-wider">QUANTITY</p><p className="font-medium">{intel.quantity} {intel.quantityUnit}</p></div>
            <div><p className="text-xs text-foreground-muted tracking-wider">CONDITION</p><p className="font-medium">{intel.condition}</p></div>
            <div><p className="text-xs text-foreground-muted tracking-wider">AI ASSESSMENT</p><p className="font-medium text-accent">{intel.reusability} reuse potential · {intel.confidence}% confidence</p></div>
            <div><p className="text-xs text-foreground-muted tracking-wider">STATUS</p><p className="font-medium">{material.status}</p></div>
            {orgName && <div className="col-span-2"><p className="text-xs text-foreground-muted tracking-wider">MATCHED WITH</p><p className="font-medium">{orgName}</p></div>}
          </div>
        </div>
        <h2 className="font-display text-xl mb-4">Lifecycle Timeline</h2>
        <div className="space-y-0">
          {(passport?.timeline || []).map((event, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center"><div className="w-3 h-3 rounded-full bg-accent mt-1.5" />{i < (passport?.timeline.length || 0) - 1 && <div className="w-px flex-1 bg-white/10 my-1" />}</div>
              <div className="pb-6"><p className="font-medium text-sm">{event.status}</p><p className="text-xs text-foreground-muted">{formatDate(event.timestamp)}{event.note ? ` · ${event.note}` : ""}</p></div>
            </div>
          ))}
        </div>
        <div className="mt-8"><Link href={`/materials/${id}`} className="text-sm text-accent hover:underline">← Back to material</Link></div>
      </main>
    </div>
  );
}
