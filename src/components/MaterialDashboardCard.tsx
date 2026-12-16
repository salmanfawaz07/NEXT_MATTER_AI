"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { Material } from "@/types";

export function MaterialDashboardCard({ material }: { material: Material }) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (!window.confirm(`Delete ${material.intelligence.objectType || "this material"}? This also removes its matches, offers, and passport.`)) return;
    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/materials/${material.id}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Could not delete material");
      }
      window.location.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete material");
      setDeleting(false);
    }
  }

  return <div className="card-float overflow-hidden hover:border-accent/30 transition-colors">
    <Link href={`/materials/${material.id}`} className="block">
      {material.imageUrl && <img src={material.imageUrl} alt="" className="w-full h-36 object-cover" />}
      <div className="p-4"><p className="font-medium text-sm mb-1">{material.intelligence.objectType}</p><p className="text-xs text-foreground-secondary">{material.intelligence.materialType} · {material.intelligence.condition} · {material.status}</p></div>
    </Link>
    <div className="px-4 pb-4">
      {error && <p className="text-xs text-red-400 mb-2">{error}</p>}
      <button type="button" onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-1.5 text-xs text-red-300/80 hover:text-red-300 disabled:opacity-50" aria-label={`Delete ${material.intelligence.objectType}`}><Trash2 size={14} />{deleting ? "Deleting..." : "Delete material"}</button>
    </div>
  </div>;
}