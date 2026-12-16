import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getMaterials } from "@/lib/db";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const materials = await getMaterials(session.userId);
    return NextResponse.json({ materials });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
