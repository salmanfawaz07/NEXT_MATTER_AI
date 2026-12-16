import { promises as fs } from "fs";
import path from "path";
import type { Material, Organization, MaterialRequirement, Match, Offer, MaterialPassport, ImpactMetrics } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");

async function ensureDataDir() {
  try { await fs.mkdir(DATA_DIR, { recursive: true }); } catch {}
}

async function readJSON<T>(filename: string, fallback: T): Promise<T> {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, filename), "utf-8");
    return JSON.parse(raw) as T;
  } catch { return fallback; }
}

async function writeJSON<T>(filename: string, data: T): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2), "utf-8");
}

export async function getMaterials(userId?: string): Promise<Material[]> {
  const all = await readJSON<Material[]>("materials.json", []);
  if (userId) return all.filter((m) => m.userId === userId);
  return all;
}

export async function getMaterial(id: string): Promise<Material | null> {
  const all = await getMaterials();
  return all.find((m) => m.id === id) || null;
}

export async function saveMaterial(material: Material): Promise<Material> {
  const all = await getMaterials();
  const idx = all.findIndex((m) => m.id === material.id);
  if (idx >= 0) all[idx] = material; else all.push(material);
  await writeJSON("materials.json", all);
  return material;
}

export async function updateMaterialStatus(id: string, status: Material["status"]): Promise<Material | null> {
  const material = await getMaterial(id);
  if (!material) return null;
  material.status = status;
  material.updatedAt = new Date().toISOString();
  return saveMaterial(material);
}

export async function deleteMaterial(id: string): Promise<boolean> {
  const materials = await getMaterials();
  const remaining = materials.filter((material) => material.id !== id);
  if (remaining.length === materials.length) return false;
  await writeJSON("materials.json", remaining);
  await writeJSON("matches.json", (await getMatches()).filter((match) => match.materialId !== id));
  await writeJSON("offers.json", (await getOffers()).filter((offer) => offer.materialId !== id));
  await writeJSON("passports.json", (await readJSON<MaterialPassport[]>("passports.json", [])).filter((passport) => passport.materialId !== id));
  return true;
}

export async function getOrganizations(): Promise<Organization[]> {
  return readJSON<Organization[]>("organizations.json", []);
}

export async function getOrganization(id: string): Promise<Organization | null> {
  const all = await getOrganizations();
  return all.find((o) => o.id === id) || null;
}

export async function getRequirements(): Promise<MaterialRequirement[]> {
  return readJSON<MaterialRequirement[]>("requirements.json", []);
}

export async function getActiveRequirements(): Promise<MaterialRequirement[]> {
  return (await getRequirements()).filter((r) => r.active);
}

export async function getMatches(materialId?: string): Promise<Match[]> {
  const all = await readJSON<Match[]>("matches.json", []);
  if (materialId) return all.filter((m) => m.materialId === materialId);
  return all;
}

export async function saveMatch(match: Match): Promise<Match> {
  const all = await getMatches();
  all.push(match);
  await writeJSON("matches.json", all);
  return match;
}

export async function getOffers(materialId?: string): Promise<Offer[]> {
  const all = await readJSON<Offer[]>("offers.json", []);
  if (materialId) return all.filter((o) => o.materialId === materialId);
  return all;
}

export async function saveOffer(offer: Offer): Promise<Offer> {
  const all = await getOffers();
  const idx = all.findIndex((o) => o.id === offer.id);
  if (idx >= 0) all[idx] = offer; else all.push(offer);
  await writeJSON("offers.json", all);
  return offer;
}

export async function updateOfferStatus(id: string, status: Offer["status"]): Promise<Offer | null> {
  const all = await getOffers();
  const offer = all.find((o) => o.id === id);
  if (!offer) return null;
  offer.status = status;
  offer.updatedAt = new Date().toISOString();
  await writeJSON("offers.json", all);
  return offer;
}

export async function getPassport(materialId: string): Promise<MaterialPassport | null> {
  const all = await readJSON<MaterialPassport[]>("passports.json", []);
  return all.find((p) => p.materialId === materialId) || null;
}

export async function savePassport(passport: MaterialPassport): Promise<MaterialPassport> {
  const all = await readJSON<MaterialPassport[]>("passports.json", []);
  const idx = all.findIndex((p) => p.materialId === passport.materialId);
  if (idx >= 0) all[idx] = passport; else all.push(passport);
  await writeJSON("passports.json", all);
  return passport;
}

export async function appendPassportEvent(materialId: string, status: Material["status"], note?: string): Promise<MaterialPassport | null> {
  let passport = await getPassport(materialId);
  if (!passport) return null;
  passport.timeline.push({ status, timestamp: new Date().toISOString(), note });
  return savePassport(passport);
}

export async function getImpactMetrics(): Promise<ImpactMetrics> {
  const materials = await getMaterials();
  const offers = await getOffers();
  const matches = await getMatches();
  const reused = materials.filter((m) => m.status === "REUSED").length;
  const accepted = offers.filter((o) => o.status === "ACCEPTED" || o.status === "COMPLETED").length;
  return {
    materialsReused: reused,
    materialsDiverted: materials.filter((m) => ["MATCHED", "OFFER_SENT", "ACCEPTED", "REUSED"].includes(m.status)).length,
    successfulMatches: accepted,
    organizationsConnected: new Set(matches.map((m) => m.organizationId)).size,
    estimatedValueRecovered: reused * 85 + accepted * 40,
  };
}
