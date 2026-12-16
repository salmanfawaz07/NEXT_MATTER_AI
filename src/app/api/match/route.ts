import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getMaterial, updateMaterialStatus, appendPassportEvent } from "@/lib/db";
import { findMatchesForMaterial } from "@/lib/matching";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { materialId } = await req.json();
    if (!materialId) return NextResponse.json({ error: "materialId required" }, { status: 400 });
    const material = await getMaterial(materialId);
    if (!material || material.userId !== session.userId) return NextResponse.json({ error: "Material not found" }, { status: 404 });
    const matches = await findMatchesForMaterial(material);
    if (matches.length > 0) {
      await updateMaterialStatus(materialId, "MATCHED");
      await appendPassportEvent(materialId, "MATCHED", `${matches.length} compatible organizations found`);
    }
    return NextResponse.json({ matches });
  } catch (err) {
    console.error("Match error:", err);
    return NextResponse.json({ error: "Matching failed" }, { status: 500 });
  }
}
