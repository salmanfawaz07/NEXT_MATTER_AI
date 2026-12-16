import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getMaterial, saveOffer, updateMaterialStatus, appendPassportEvent, updateOfferStatus, getOrganization } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";
import type { Offer } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const { materialId, organizationId, matchId, quantity, message } = body;
    if (!materialId || !organizationId || !matchId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    const material = await getMaterial(materialId);
    if (!material || material.userId !== session.userId) return NextResponse.json({ error: "Material not found" }, { status: 404 });
    const now = new Date().toISOString();
    const offer: Offer = {
      id: uuidv4(), materialId, organizationId, matchId,
      quantity: quantity || material.intelligence.quantity,
      message: message || "I would like to offer this material for reuse.",
      status: "PENDING", createdAt: now, updatedAt: now,
    };
    await saveOffer(offer);
    await updateMaterialStatus(materialId, "OFFER_SENT");
    const org = await getOrganization(organizationId);
    await appendPassportEvent(materialId, "OFFER_SENT", `Offer sent to ${org?.name || "organization"}`);
    return NextResponse.json({ offer });
  } catch (err) {
    console.error("Offer error:", err);
    return NextResponse.json({ error: "Failed to send offer" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { offerId, status } = await req.json();
    if (!offerId || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    const offer = await updateOfferStatus(offerId, status);
    if (!offer) return NextResponse.json({ error: "Offer not found" }, { status: 404 });
    if (status === "ACCEPTED") {
      await updateMaterialStatus(offer.materialId, "ACCEPTED");
      await appendPassportEvent(offer.materialId, "ACCEPTED", "Offer accepted by organization");
    }
    if (status === "COMPLETED") {
      await updateMaterialStatus(offer.materialId, "REUSED");
      await appendPassportEvent(offer.materialId, "REUSED", "Material successfully reused");
    }
    return NextResponse.json({ offer });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
