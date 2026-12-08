import { TOWN_COORDS, REGION_LABELS } from "@/lib/reel/geo";
import { regionFor } from "@/lib/family/careLocation";

export type Place = { town: string | null; region: string | null };
const clean = (v?: string | null) => (v ?? "").toLowerCase().replace(/[^a-z0-9']+/g, " ").trim();

/** Reduce any saved text (which may be a street address) to a town and region only. Never returns the raw text. */
export function toPlace(...texts: (string | null | undefined)[]): Place {
  for (const t of texts) {
    const c = clean(t);
    if (!c) continue;
    const town = TOWN_COORDS.map(([n]) => [n, c.indexOf(n)] as const).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0]?.[0] ?? null;
    const region = regionFor(town ?? t) ?? (c.includes("tobago") ? "Tobago" : null);
    if (town || region) return { town, region };
  }
  return { town: null, region: null };
}

export type Person = { id: string; name: string; kind: "caregiver" | "family"; place: Place; flags: Record<string, boolean>; travel?: string[]; locationSource?: "care" | "contact" | "none" };
export type RegionRow = { region: string; caregivers: number; available: number; verified: number; families: number; unmatched: number; matched: number; travelReach: number; gap: number };

/** Gap = unmatched families minus available caregivers who live in or will travel to the region. Counts, not guarantees. */
export function regionSummary(people: Person[]): RegionRow[] {
  return REGION_LABELS.map((region) => {
    const cg = people.filter((p) => p.kind === "caregiver" && p.place.region === region);
    const fam = people.filter((p) => p.kind === "family" && p.place.region === region);
    const reach = people.filter((p) => p.kind === "caregiver" && p.flags.available && p.place.region !== region && (p.travel ?? []).some((a) => toPlace(a).region === region)).length;
    const available = cg.filter((p) => p.flags.available).length;
    const unmatched = fam.filter((p) => !p.flags.matched).length;
    return { region, caregivers: cg.length, available, verified: cg.filter((p) => p.flags.verified).length, families: fam.length, unmatched, matched: fam.length - unmatched, travelReach: reach, gap: Math.max(0, unmatched - available - reach) };
  });
}
