export type MaterialStatus = "AVAILABLE" | "ANALYZED" | "MATCHED" | "OFFER_SENT" | "ACCEPTED" | "REUSED";
export type OfferStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED";

export interface MaterialIntelligence {
  materialType: string;
  objectType: string;
  materialName?: string;
  materialCategory?: string;
  condition: "EXCELLENT" | "GOOD" | "FAIR" | "POOR" | "UNKNOWN";
  quantity: number;
  quantityUnit: string;
  reusability: "HIGH" | "MEDIUM" | "LOW";
  confidence: number;
  visibleDamage: string;
  observations: string;
  potentialUses: string[];
  characteristics?: string[];
  safetyNotes?: string[];
  suggestedRecipients?: string[];
  reasoning?: string;
}

export interface NextLifeSuggestion {
  name: string;
  suitability: number;
  explanation: string;
  transformation: string;
  recipientType: string;
  advantages: string;
}

export interface Organization {
  id: string;
  name: string;
  type: string;
  location: string;
  description: string;
  latitude?: number;
  longitude?: number;
  source?: "official-seed" | "verified-seed";
  sourceUrl?: string;
  mapsUrl?: string;
  categories?: string[];
}

export interface MaterialRequirement {
  id: string;
  organizationId: string;
  materialType: string;
  quantityMin: number;
  quantityMax: number;
  condition: string;
  purpose: string;
  active: boolean;
}

export interface Material {
  id: string;
  userId: string;
  imageUrl: string;
  description?: string;
  intelligence: MaterialIntelligence;
  nextLifeSuggestions: NextLifeSuggestion[];
  status: MaterialStatus;
  passportId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Match {
  id: string;
  materialId: string;
  organizationId: string;
  requirementId: string;
  score: number;
  explanation: string[];
  distanceKm?: number;
  createdAt: string;
}

export interface Offer {
  id: string;
  materialId: string;
  organizationId: string;
  matchId: string;
  quantity: number;
  message: string;
  status: OfferStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MaterialPassport {
  id: string;
  materialId: string;
  passportId: string;
  timeline: { status: MaterialStatus; timestamp: string; note?: string }[];
  secondLife?: string;
  matchedOrganization?: string;
}

export interface ImpactMetrics {
  materialsReused: number;
  materialsDiverted: number;
  successfulMatches: number;
  organizationsConnected: number;
  estimatedValueRecovered: number;
}
