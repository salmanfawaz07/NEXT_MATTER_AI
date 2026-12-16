import { promises as fs } from "fs";
import path from "path";
import type { Organization, MaterialRequirement } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");

const organizations: Organization[] = [
  { id: "org-tworks", name: "T-Works", type: "Maker / Prototyping Center", location: "Rangareddy, Hyderabad, Telangana", description: "Government of Telangana prototyping center with wood, metal, 3D printing and fabrication facilities.", source: "official-seed", sourceUrl: "https://tworks.telangana.gov.in/", categories: ["makerspace", "fabrication", "wood", "metal"] },
  { id: "org-banyan", name: "Banyan Nation", type: "Plastic Recycling", location: "Hyderabad, Telangana", description: "Plastic recycling and circular economy organization.", source: "verified-seed", categories: ["plastic", "recycling", "circular economy"] },
  { id: "org-syjecotech", name: "SYJ ECO TECH", type: "Collection / Recycling", location: "Rangareddy, Telangana", description: "Plastic collection, recycling and waste aggregation organization.", source: "verified-seed", categories: ["plastic", "collection", "recycling"] },
  { id: "org-ssrec", name: "SSREC / EcoStrong", type: "Construction & Demolition Waste", location: "Hyderabad, Telangana", description: "Construction and demolition waste processing and recycled construction materials.", source: "verified-seed", categories: ["construction", "c&d waste", "recycling"] },
];

const requirements: MaterialRequirement[] = [
  { id: "req-001", organizationId: "org-tworks", materialType: "WOOD", quantityMin: 1, quantityMax: 500, condition: "Reusable", purpose: "Prototyping and fabrication", active: true },
  { id: "req-002", organizationId: "org-tworks", materialType: "METAL", quantityMin: 1, quantityMax: 500, condition: "Reusable", purpose: "Metal fabrication and prototyping", active: true },
  { id: "req-003", organizationId: "org-banyan", materialType: "PLASTIC", quantityMin: 1, quantityMax: 10000, condition: "Reusable", purpose: "Plastic recycling", active: true },
  { id: "req-004", organizationId: "org-syjecotech", materialType: "PLASTIC", quantityMin: 1, quantityMax: 10000, condition: "Reusable", purpose: "Plastic collection and aggregation", active: true },
  { id: "req-005", organizationId: "org-ssrec", materialType: "CONCRETE", quantityMin: 1, quantityMax: 10000, condition: "Reusable", purpose: "Construction waste processing", active: true },
];

export async function seedDatabase() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, "organizations.json"), JSON.stringify(organizations, null, 2));
  await fs.writeFile(path.join(DATA_DIR, "requirements.json"), JSON.stringify(requirements, null, 2));
  for (const f of ["materials.json", "matches.json", "offers.json", "passports.json", "users.json"]) {
    try { await fs.access(path.join(DATA_DIR, f)); } catch { await fs.writeFile(path.join(DATA_DIR, f), "[]"); }
  }
  console.log("NEXTMATTER seed data written.");
}
