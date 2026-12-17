import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { analyzeMaterial, generateNextLife } from "@/services/ai";
import { saveMaterial, savePassport } from "@/lib/db";
import { generatePassportId } from "@/lib/utils";
import { v4 as uuidv4 } from "uuid";
import type { Material, MaterialPassport } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const formData = await req.formData();
    const file = formData.get("image") as File | null;
    const description = (formData.get("description") as string) || "";
    if (!file) return NextResponse.json({ error: "Image required" }, { status: 400 });
    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const intelligence = await analyzeMaterial(base64, description, file.type || "image/jpeg");
    const nextLifeSuggestions = await generateNextLife(intelligence);
    const materialId = uuidv4();
    const passportId = generatePassportId();
    const now = new Date().toISOString();
    const imageUrl = `data:${file.type};base64,${base64}`;
    const material: Material = {
      id: materialId, userId: session.userId, imageUrl, description: description || undefined,
      intelligence, nextLifeSuggestions, status: "ANALYZED", passportId, createdAt: now, updatedAt: now,
    };
    await saveMaterial(material);
    const passport: MaterialPassport = {
      id: uuidv4(), materialId, passportId,
      timeline: [
        { status: "AVAILABLE", timestamp: now, note: "Material discovered" },
        { status: "ANALYZED", timestamp: now, note: "AI material intelligence completed" },
      ],
    };
    await savePassport(passport);
    return NextResponse.json({ material, intelligence, nextLifeSuggestions, passportId });
  } catch (err) {
    console.error("Analyze error:", err);
    if (err instanceof Error && err.message === "AI_NOT_CONFIGURED") return NextResponse.json({ error: "AI analysis is not configured. Add OPENROUTER_API_KEY to .env.local or your deployment environment." }, { status: 503 });
    if (err instanceof Error && err.message.startsWith("OPENROUTER_API_ERROR:")) {
      const status = Number(err.message.split(":")[1]);
      if (status === 400) return NextResponse.json({ error: "OpenRouter could not process this image. Upload a JPEG, PNG, GIF, or WebP image and try again." }, { status: 400 });
      if (status === 401 || status === 403) return NextResponse.json({ error: "OpenRouter rejected the API key or account access. Check OPENROUTER_API_KEY and your OpenRouter account." }, { status: 502 });
      if (status === 402) return NextResponse.json({ error: "OpenRouter requires credits for this request. Check your account credits and selected model." }, { status: 402 });
      if (status === 404) return NextResponse.json({ error: "The selected OpenRouter vision model is unavailable. Try again later." }, { status: 502 });
      if (status === 429) return NextResponse.json({ error: "The OpenRouter free model is rate-limited right now. Wait briefly and try again." }, { status: 429 });
      return NextResponse.json({ error: "OpenRouter is temporarily unavailable. Try again shortly." }, { status: 502 });
    }
    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 });
  }
}
