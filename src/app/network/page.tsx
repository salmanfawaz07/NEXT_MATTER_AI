"use client";
import { useEffect, useState } from "react";
import { AppNavbar } from "@/components/Navbar";
import type { Organization } from "@/types";

const locations = ["All Telangana", "Hyderabad", "Warangal", "Hanamkonda", "Rangareddy", "Other Telangana"];
const filters = ["All", "Recyclers", "Furniture", "Manufacturers", "Makerspaces", "Construction", "Workshops", "Material Processors"];

export default function NetworkPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("All Telangana");
  const [filter, setFilter] = useState("All");
  const [source, setSource] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      fetch(`/api/network/search?q=${encodeURIComponent(query || "recycling maker fabrication furniture construction")}&location=${encodeURIComponent(location)}`)
        .then((response) => response.json())
        .then((data) => { setOrganizations(data.organizations || []); setSource(data.source || ""); })
        .catch(() => { setOrganizations([]); setSource(""); });
    }, 250);
    return () => clearTimeout(timer);
  }, [query, location]);

  const visible = organizations.filter((organization) => filter === "All" || `${organization.type} ${(organization.categories || []).join(" ")}`.toLowerCase().includes(filter.toLowerCase().replace("makerspaces", "makerspace").replace("material processors", "recycling")));
  return <div className="min-h-screen bg-[#0B0F1A]"><AppNavbar /><main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
    <p className="text-xs tracking-[0.2em] text-accent mb-2">DATA & NETWORK INTELLIGENCE</p><h1 className="font-display text-3xl mb-2">What if materials were as discoverable as information?</h1>
    <div className="grid md:grid-cols-3 gap-4 my-10">{[["SUPPLY", "Your materials"], ["DEMAND", "Active requirements"], ["CONNECTIONS", "Verified organizations"]].map(([label, value]) => <div className="card-float p-5" key={label}><p className="text-xs text-accent tracking-wider mb-2">{label}</p><p className="text-2xl font-semibold">{label === "CONNECTIONS" ? visible.length : "—"}</p><p className="text-sm text-foreground-secondary">{value}</p></div>)}</div>
    <div className="flex flex-col gap-4 mb-8"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search Telangana network..." className="w-full bg-white/5 border border-white/10 rounded-md px-4 py-3 text-sm text-white focus:outline-none focus:border-accent/50" /><div className="flex flex-wrap gap-2">{locations.map((item) => <button key={item} onClick={() => setLocation(item)} className={`px-3 py-1.5 rounded text-xs ${location === item ? "bg-accent text-[#0B0F1A]" : "bg-white/5 text-foreground-secondary"}`}>{item}</button>)}</div><div className="flex flex-wrap gap-2">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={`px-3 py-1.5 rounded text-xs ${filter === item ? "bg-white/15 text-white" : "text-foreground-muted"}`}>{item}</button>)}</div></div>
    {source && <p className="text-xs text-foreground-muted mb-4">Local Telangana registry</p>}
    {visible.length === 0 ? <div className="card-float p-12 text-center text-foreground-secondary">No verified network organizations found for this material yet.<br /><span className="text-sm text-foreground-muted">Try expanding your search area.</span></div> : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{visible.map((organization) => <article key={organization.id} className="card-float p-5"><p className="font-medium mb-1">{organization.name}</p><p className="text-xs text-foreground-muted mb-3">{organization.location}</p><p className="text-sm text-foreground-secondary mb-4">{organization.type}</p>{organization.categories && <p className="text-xs text-accent mb-4">{organization.categories.join(" · ")}</p>}<div className="flex gap-3">{organization.sourceUrl && <a href={organization.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">SOURCE</a>}<span className="text-xs text-foreground-muted">{organization.source === "official-seed" ? "Official source" : "Verified seed"}</span></div></article>)}</div>}
  </main></div>;
}
