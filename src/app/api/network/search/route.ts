import { NextRequest, NextResponse } from "next/server";
import { getOrganizations } from "@/lib/db";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const search = params.get("q")?.trim() || "recycling maker fabrication furniture construction";
  const location = params.get("location") || "All Telangana";
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
  const organizations = (await getOrganizations()).filter((organization) => {
    const matchesLocation = location === "All Telangana" || organization.location.toLowerCase().includes(location.toLowerCase());
    const haystack = `${organization.name} ${organization.type} ${organization.description} ${(organization.categories || []).join(" ")}`.toLowerCase();
    return matchesLocation && terms.some((term) => haystack.includes(term));
  });
  return NextResponse.json({ organizations, source: "local-telangana-registry" });
}