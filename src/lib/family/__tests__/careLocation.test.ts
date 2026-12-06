// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { localReading, locationTier, prioritiseByCareArea, regionFor } from "../careLocation";
import { primaryCareLocation } from "../../../../supabase/functions/_shared/careLocation";

const freeport = { community: "Freeport", region: "Central Trinidad" };
const people = [
  { id: "corridor", location: "Arima", match_score: 95 },
  { id: "central", location: "Chaguanas", match_score: 70 },
  { id: "same", location: "Freeport", match_score: 60 },
];
describe("family care location", () => {
  it("uses the registered Freeport care location before the Arouca contact location", () => {
    expect(primaryCareLocation("Freeport", "Arouca", "contact address")).toBe("Freeport");
  });
  it("does not substitute an administrator or contact location for an unknown explicit care address", () => {
    expect(primaryCareLocation("New care address", "Arouca")).toBe("New care address");
  });
  it("requests clarification instead of inventing a place when all locations are missing", () => {
    expect(primaryCareLocation(null, " ", null)).toBeNull();
  });
  it("places Freeport in Central Trinidad, not the East-West Corridor", () => {
    expect(regionFor("Freeport")).toBe("Central Trinidad");
    expect(regionFor("arouca")).toBe("East-West Corridor");
  });
  it("puts the same community first, then nearby Central communities", () => {
    expect(prioritiseByCareArea(people, freeport, false).map((p) => p.id)).toEqual(["same", "central"]);
  });
  it("adds East-West Corridor caregivers only after the family expands the search", () => {
    expect(prioritiseByCareArea(people, freeport, true).map((p) => p.id)).toEqual(["same", "central", "corridor"]);
  });
  it("does not invent a local tier when the care location is missing", () => {
    expect(locationTier("Freeport", null)).toBe(3);
  });
  it("prioritises surrounding Couva communities before the wider Central region", () => {
    expect(locationTier("Couva", freeport)).toBe(1);
    expect(locationTier("Chaguanas", freeport)).toBe(2);
  });
  it("keeps nationwide guides and prioritises Central reading without promoting unrelated Arima content", () => {
    const posts = [
      { title: "Care in Arima", description: "Local options" },
      { title: "Medication safety", description: "For every household" },
      { title: "Care in Freeport", description: "Community support" },
    ];
    expect(localReading(posts, freeport).map((p) => p.title)).toEqual(["Care in Freeport", "Medication safety"]);
  });
});
