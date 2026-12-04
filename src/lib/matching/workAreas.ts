import { TRINIDAD_TOBAGO_LOCATIONS } from "@/constants/locations";

export const workAreaOptions = TRINIDAD_TOBAGO_LOCATIONS.map(area => ({ ...area, town: area.label.split(" - ").at(-1) ?? area.label }));
export function areaAllowed(area: string | null, allowed: string[] | null, excluded: string[]) {
  if (!area) return allowed === null && excluded.length === 0;
  if (excluded.includes(area)) return false;
  return allowed === null || allowed.includes(area);
}