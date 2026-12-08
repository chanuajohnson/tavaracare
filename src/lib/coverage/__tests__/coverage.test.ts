// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { toPlace, regionSummary } from "../coverage";
describe("coverage", () => {
  it("reduces a street address to a town, never defaulting", () => {
    expect(toPlace("199 Monica Drive, Palmiste, San Fernando").town).toBe("palmiste");
    expect(toPlace("", null)).toEqual({ town: null, region: null });
  });
  it("counts a gap only after available and travelling caregivers", () => {
    const rows = regionSummary([
      { id: "f", name: "", kind: "family", place: { town: "freeport", region: "Central Trinidad" }, flags: { matched: false } },
      { id: "f2", name: "", kind: "family", place: { town: "couva", region: "Central Trinidad" }, flags: { matched: false } },
      { id: "c", name: "", kind: "caregiver", place: { town: "arima", region: "East-West Corridor" }, flags: { available: true }, travel: ["Couva"] },
    ]);
    expect(rows.find((r) => r.region === "Central Trinidad")!.gap).toBe(1);
  });
});
