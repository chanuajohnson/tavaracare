import { TRINIDAD_TOBAGO_LOCATIONS } from "@/constants/locations";

export type CareArea = { community: string | null; region: string | null; area_key?: string | null; needs_clarification?: boolean };
type Located = { location?: string | null; match_score?: number };
const clean = (v?: string | null) => (v ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const REGIONS: Record<string, string[]> = {
  "Central Trinidad": ["chaguanas", "couva", "cunupia", "freeport", "claxton bay", "california", "point lisas", "carapichaima", "enterprise", "longdenville", "chase village", "preysal", "gran couva", "mc bean"],
  "South Trinidad": ["san fernando", "palmiste", "la brea", "point fortin", "siparia", "princes town", "princess town", "penal", "marabella", "vistabella", "gasparillo", "fyzabad", "debe", "moruga", "cedros"],
  "East-West Corridor": ["arima", "maloney", "d abadie", "dabadie", "tunapuna", "curepe", "st augustine", "trincity", "arouca", "port of spain", "diego martin", "maraval", "belmont", "laventille", "san juan", "barataria", "piarco", "valsayn", "tacarigua"],
  "East Trinidad": ["sangre grande", "valencia", "toco", "manzanilla", "matura"],
  Tobago: ["tobago", "scarborough", "crown point", "plymouth", "roxborough", "canaan"],
};
export function regionFor(place?: string | null) {
  const p = clean(place);
  if (!p) return null;
  const known = TRINIDAD_TOBAGO_LOCATIONS.find((l) => clean(l.value.replace(/_/g, " ")) === p || clean(l.label.split(" - ").at(-1)) === p);
  if (known) {
    const admin = clean(known.administrative_region);
    if (known.region === "tobago") return "Tobago";
    if (admin.includes("couva") || admin.includes("chaguanas")) return "Central Trinidad";
    if (["siparia", "penal", "princes town", "san fernando", "point fortin"].some((a) => admin.includes(a))) return "South Trinidad";
    if (admin.includes("sangre grande") || admin.includes("mayaro")) return "East Trinidad";
    return "East-West Corridor";
  }
  const text = clean(known?.label.split(" - ").at(-1) ?? place);
  return Object.entries(REGIONS).find(([, towns]) => towns.some((t) => text.includes(t)))?.[0] ?? null;
}
/** Administrative neighbours are a locality proxy, not a distance or travel guarantee. */
const administrativeArea = (place?: string | null) => {
  const p = clean(place);
  return TRINIDAD_TOBAGO_LOCATIONS.find((l) => clean(l.value.replace(/_/g, " ")) === p || clean(l.label.split(" - ").at(-1)) === p)?.administrative_region;
};
/** 0 same community, 1 surrounding municipality, 2 same region, 3 elsewhere or unknown. */
export function locationTier(caregiverLocation: string | null | undefined, area: CareArea | null) {
  if (!area?.community && !area?.region) return 3;
  const loc = clean(caregiverLocation);
  if (area.community && loc.includes(clean(area.community))) return 0;
  const nearby = administrativeArea(area.community);
  if (nearby && clean(administrativeArea(caregiverLocation)) === clean(nearby)) return 1;
  if (area.region && regionFor(caregiverLocation) === area.region) return 2;
  return 3;
}
/** Local first; expanded search adds nationwide matches after local ones, never removing active care teams. */
export function prioritiseByCareArea<T extends Located>(items: T[], area: CareArea | null, expanded: boolean) {
  const ranked = items.map((item, i) => ({ item, i, tier: locationTier(item.location, area) }))
    .sort((a, b) => a.tier - b.tier || (b.item.match_score ?? 0) - (a.item.match_score ?? 0) || a.i - b.i);
  const local = ranked.filter((r) => r.tier < 3);
  return (expanded ? ranked : local).map((r) => r.item);
}

export function readingPlace(post: { title: string; description: string }) {
  const text = ` ${clean(`${post.title} ${post.description}`)} `;
  return TRINIDAD_TOBAGO_LOCATIONS.map((l) => l.label.split(" - ").at(-1) ?? l.label)
    .sort((a, b) => b.length - a.length)
    .find((town) => text.includes(` ${clean(town)} `)) ?? null;
}
/** General guides stay eligible nationwide; unrelated local articles are available through All articles. */
export function localReading<T extends { title: string; description: string }>(posts: T[], area: CareArea | null) {
  return posts.map((post, i) => ({ post, i, place: readingPlace(post) }))
    .filter((row) => !row.place || (!!area?.community && locationTier(row.place, area) < 3))
    .sort((a, b) => (a.place ? locationTier(a.place, area) : 3) - (b.place ? locationTier(b.place, area) : 3) || a.i - b.i)
    .map((row) => row.post);
}
