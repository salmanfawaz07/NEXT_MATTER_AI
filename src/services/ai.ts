import type { MaterialIntelligence, NextLifeSuggestion } from "@/types";
import { z } from "zod";

const IntelligenceSchema = z.object({
  materialName: z.string().default("Unknown material"),
  materialCategory: z.string().default("Unknown"),
  materialType: z.string(),
  objectType: z.string().default("Unknown material"),
  condition: z.preprocess((value) => typeof value === "string" ? value.toUpperCase() : value, z.enum(["EXCELLENT", "GOOD", "FAIR", "POOR", "UNKNOWN"])),
  estimatedQuantity: z.union([z.string(), z.number()]).transform(String).default("Unknown"),
  quantity: z.number().nonnegative().default(0),
  quantityUnit: z.string().default("units"),
  reusability: z.enum(["HIGH", "MEDIUM", "LOW"]).default("LOW"),
  confidence: z.number().min(0).max(100),
  characteristics: z.array(z.string()).default([]),
  reusePotential: z.string().default("Unknown"),
  suggestedSecondLives: z.array(z.string()).default([]),
  safetyNotes: z.array(z.string()).default([]),
  suggestedRecipients: z.array(z.string()).default([]),
  reasoning: z.string().default("Assessment based on visible evidence only."),
  visibleDamage: z.string().default("Unknown"),
  observations: z.string().default("Assessment based on visible evidence only."),
  potentialUses: z.array(z.string()).default([]),
});

export async function analyzeMaterial(imageBase64: string, description?: string, mimeType = "image/jpeg"): Promise<MaterialIntelligence> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) throw new Error("AI_NOT_CONFIGURED");
  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "nvidia/nemotron-3.5-super-vl:free",
        messages: [{
          role: "user",
          content: [
            {
              type: "text",
              text: `You are NEXTMATTER Material Intelligence. Infer only what is visible or stated. Use Unknown or Estimated when uncertain. Return ONLY JSON with this exact shape: {"materialName":"string","materialCategory":"string","materialType":"string","condition":"Excellent|Good|Fair|Poor|Unknown","estimatedQuantity":"string","confidence":0,"characteristics":["string"],"reusePotential":"string","suggestedSecondLives":["string"],"safetyNotes":["string"],"suggestedRecipients":["string"],"reasoning":"string"}. User description: ${description || "None provided"}`,
            },
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
          ],
        }],
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
    });

    if (!response.ok) throw new Error(`OPENROUTER_API_ERROR:${response.status}`);

    const data: unknown = await response.json();
    if (
      typeof data !== "object" ||
      data === null ||
      !("choices" in data) ||
      !Array.isArray(data.choices)
    ) {
      throw new Error("OpenRouter returned an invalid response.");
    }

    const choice: unknown = data.choices[0];
    if (
      typeof choice !== "object" ||
      choice === null ||
      !("message" in choice) ||
      typeof choice.message !== "object" ||
      choice.message === null ||
      !("content" in choice.message) ||
      typeof choice.message.content !== "string"
    ) {
      throw new Error("OpenRouter returned no material analysis.");
    }

    const parsed = IntelligenceSchema.parse(JSON.parse(choice.message.content));
    return {
      ...parsed,
      materialType: parsed.materialType.toUpperCase(),
      objectType: parsed.materialName || parsed.objectType,
      condition: parsed.condition.toUpperCase() as MaterialIntelligence["condition"],
      potentialUses: parsed.suggestedSecondLives,
      observations: parsed.reasoning,
      visibleDamage: parsed.safetyNotes.join("; ") || "Unknown",
      quantity: Number.parseFloat(parsed.estimatedQuantity) || 0,
    };
  } catch (err) {
    console.error("OpenRouter analysis failed:", err);
    throw err;
  }
}

function simulateIntelligence(description?: string): MaterialIntelligence {
  const desc = (description || "").toLowerCase();
  if (desc.includes("pallet") || desc.includes("wood") || !desc) {
    return { materialType: "WOOD", objectType: "Industrial Wooden Pallets", condition: "GOOD", quantity: 120, quantityUnit: "units", reusability: "HIGH", confidence: 96, visibleDamage: "Minor edge wear and occasional nail holes", observations: "Standard industrial pallets in solid condition. Boards are intact with minimal splitting. Suitable for structural and furniture applications after light processing.", potentialUses: ["Modular seating", "Display structures", "Urban planters", "Workshop tables", "Wall cladding"] };
  }
  if (desc.includes("tile") || desc.includes("ceramic")) {
    return { materialType: "TILE", objectType: "Unused Ceramic Tiles", condition: "EXCELLENT", quantity: 400, quantityUnit: "units", reusability: "HIGH", confidence: 94, visibleDamage: "None visible", observations: "Unused tiles still in original packaging or stacked cleanly. Consistent color and size.", potentialUses: ["Garden paths", "Mosaic art", "Wall cladding", "Floor patching"] };
  }
  if (desc.includes("steel") || desc.includes("metal")) {
    return { materialType: "STEEL", objectType: "Leftover Steel Sections", condition: "GOOD", quantity: 45, quantityUnit: "pieces", reusability: "HIGH", confidence: 91, visibleDamage: "Surface oxidation on ends, structurally sound", observations: "Cut-offs and leftover structural steel. Good for reinforcement, frames, and fabrication.", potentialUses: ["Structural frames", "Hardware", "Sculpture", "Reinforcement"] };
  }
  return { materialType: "WOOD", objectType: "Surplus Timber / Components", condition: "GOOD", quantity: 80, quantityUnit: "units", reusability: "HIGH", confidence: 88, visibleDamage: "Minor surface marks", observations: "Reusable material with solid integrity. Suitable for multiple second-life applications.", potentialUses: ["Furniture", "Structures", "Community projects", "Workshop use"] };
}

export async function generateNextLife(intelligence: MaterialIntelligence): Promise<NextLifeSuggestion[]> {
  return generateSimulatedNextLife(intelligence);
}

function generateSimulatedNextLife(intel: MaterialIntelligence): NextLifeSuggestion[] {
  const type = intel.materialType.toUpperCase();
  if (type.includes("WOOD")) {
    return [
      { name: "Modular Seating", suitability: 94, explanation: "Pallet and timber sections can be cut and joined into modular benches and seating systems with minimal new material.", transformation: "Disassemble, sand, cut to module sizes, reassemble with hardware", recipientType: "Community Workshop / Furniture Lab", advantages: "High structural strength, abundant quantity, proven aesthetic for reclaimed look" },
      { name: "Urban Planters", suitability: 91, explanation: "Deep boxes formed from pallet boards create durable outdoor planters for community gardens.", transformation: "Cut boards, assemble planter boxes, line with landscape fabric", recipientType: "Community Project / Urban Agriculture", advantages: "Weather-resistant when treated, stackable, low cost" },
      { name: "Display Structures", suitability: 87, explanation: "Lightweight frames and shelving units for retail, exhibitions, or makerspace storage.", transformation: "Frame construction, surface finishing, optional casters", recipientType: "Makerspace / Retail / Event", advantages: "Modular, easy to transport, strong visual character" },
      { name: "Workshop Tables", suitability: 89, explanation: "Sturdy work surfaces for community workshops and school makerspaces.", transformation: "Top assembly, leg reinforcement, surface sealing", recipientType: "Education / Makerspace", advantages: "High load capacity, repairable, authentic industrial aesthetic" },
    ];
  }
  if (type.includes("TILE")) {
    return [
      { name: "Garden Path Mosaic", suitability: 93, explanation: "Tiles can be laid as durable, decorative paths and borders.", transformation: "Layout design, bedding, grouting", recipientType: "Community Project", advantages: "Weatherproof, long lasting, colorful" },
      { name: "Wall Cladding Feature", suitability: 88, explanation: "Feature walls or backsplashes using surplus tiles.", transformation: "Surface prep, adhesive, finishing", recipientType: "Construction Reuse / Interior", advantages: "Consistent size, high visual impact" },
    ];
  }
  return [
    { name: "Community Fabrication Stock", suitability: 85, explanation: "Direct supply to makerspaces and fabrication labs for multiple projects.", transformation: "Sorting, basic cleaning, inventory tagging", recipientType: "Makerspace / Fabrication Lab", advantages: "Immediate utility, reduces new material purchase" },
    { name: "Structural / Framing Elements", suitability: 82, explanation: "Use in non-critical structural or framing applications.", transformation: "Inspection, cutting to length, surface treatment", recipientType: "Construction Reuse Hub", advantages: "Known material properties, cost effective" },
  ];
}
