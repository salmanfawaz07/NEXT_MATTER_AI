import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { deleteMaterial, getMaterial, getMatches, getOrganizations, getRequirements } from "@/lib/db";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const material = await getMaterial(id);
    if (!material || material.userId !== session.userId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const matches = await getMatches(id);
    const orgs = await getOrganizations();
    const reqs = await getRequirements();
    const enriched = matches.map((m) => ({
      ...m,
      organization: orgs.find((o) => o.id === m.organizationId),
      requirement: reqs.find((r) => r.id === m.requirementId),
    }));
    return NextResponse.json({ material, matches: enriched });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const material = await getMaterial(id);
    if (!material || material.userId !== session.userId) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await deleteMaterial(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Could not delete material" }, { status: 500 });
  }
}
