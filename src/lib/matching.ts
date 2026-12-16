import type { Material, MaterialRequirement, Organization, Match } from "@/types";
import { getActiveRequirements, getOrganizations, saveMatch } from "./db";
import { v4 as uuidv4 } from "uuid";

export function scoreMatch(material: Material, requirement: MaterialRequirement, organization: Organization, distanceKm: number = 15) {
  const intel = material.intelligence;
  const explanation: string[] = [];
  let total = 0;

  const matType = intel.materialType.toUpperCase();
  const reqType = requirement.materialType.toUpperCase();
  let materialScore = 0;
  if (matType === reqType || matType.includes(reqType) || reqType.includes(matType)) {
    materialScore = 1; explanation.push("✓ Material compatible");
  } else if ((matType.includes("WOOD") && reqType.includes("WOOD")) || (matType.includes("METAL") && (reqType.includes("METAL") || reqType.includes("STEEL"))) || (matType.includes("STEEL") && (reqType.includes("METAL") || reqType.includes("STEEL")))) {
    materialScore = 0.85; explanation.push("✓ Material compatible (related category)");
  } else { materialScore = 0.1; explanation.push("✗ Material type mismatch"); }
  total += materialScore * 0.35;

  const qty = intel.quantity;
  let qtyScore = 0;
  if (qty >= requirement.quantityMin && qty <= requirement.quantityMax) { qtyScore = 1; explanation.push("✓ Quantity compatible"); }
  else if (qty >= requirement.quantityMin * 0.7 && qty <= requirement.quantityMax * 1.3) { qtyScore = 0.7; explanation.push("✓ Quantity within acceptable range"); }
  else if (qty > 0) { qtyScore = 0.3; explanation.push("~ Quantity partially compatible"); }
  else { qtyScore = 0; explanation.push("✗ Quantity incompatible"); }
  total += qtyScore * 0.2;

  const conditionMap: Record<string, number> = { EXCELLENT: 4, GOOD: 3, FAIR: 2, POOR: 1 };
  const matCond = conditionMap[intel.condition] || 2;
  const reqCondText = requirement.condition.toUpperCase();
  let condScore = 0.5;
  if (reqCondText.includes("EXCELLENT") && matCond >= 4) { condScore = 1; explanation.push("✓ Condition compatible"); }
  else if ((reqCondText.includes("GOOD") || reqCondText.includes("REUSABLE")) && matCond >= 3) { condScore = 1; explanation.push("✓ Condition compatible"); }
  else if (reqCondText.includes("FAIR") && matCond >= 2) { condScore = 0.9; explanation.push("✓ Condition compatible"); }
  else if (matCond >= 2) { condScore = 0.6; explanation.push("~ Condition acceptable"); }
  else { condScore = 0.2; explanation.push("✗ Condition below requirement"); }
  total += condScore * 0.15;

  const purpose = requirement.purpose.toLowerCase();
  const potential = (intel.potentialUses || []).map((u) => u.toLowerCase()).join(" ");
  const observations = (intel.observations || "").toLowerCase();
  let useScore = 0.4;
  const keywords = ["furniture", "planter", "structure", "workshop", "display", "seating", "table", "frame"];
  if (keywords.some((k) => purpose.includes(k) && (potential.includes(k) || observations.includes(k))) || potential.length > 0) {
    useScore = 0.9; explanation.push("✓ Intended use compatible");
  } else { explanation.push("~ Use compatibility moderate"); }
  total += useScore * 0.15;

  let distScore = 1;
  if (distanceKm <= 10) { distScore = 1; explanation.push("✓ Within practical distance"); }
  else if (distanceKm <= 30) { distScore = 0.8; explanation.push("✓ Within practical distance"); }
  else if (distanceKm <= 60) { distScore = 0.5; explanation.push("~ Moderate distance"); }
  else { distScore = 0.2; explanation.push("~ Longer distance"); }
  total += distScore * 0.1;

  total += 0.05; explanation.push("✓ Active demand");

  const score = Math.round(Math.min(100, Math.max(0, total * 100)));
  return { score, explanation };
}

export async function findMatchesForMaterial(material: Material) {
  const requirements = await getActiveRequirements();
  const organizations = await getOrganizations();
  const results: (Match & { organization: Organization; requirement: MaterialRequirement })[] = [];

  for (const req of requirements) {
    const org = organizations.find((o) => o.id === req.organizationId);
    if (!org) continue;
    const distanceKm = 15;
    const { score, explanation } = scoreMatch(material, req, org, distanceKm);
    if (score >= 45) {
      const match: Match = {
        id: uuidv4(), materialId: material.id, organizationId: org.id, requirementId: req.id,
        score, explanation, distanceKm: Math.round(distanceKm * 10) / 10, createdAt: new Date().toISOString(),
      };
      await saveMatch(match);
      results.push({ ...match, organization: org, requirement: req });
    }
  }
  results.sort((a, b) => b.score - a.score);
  return results;
}
