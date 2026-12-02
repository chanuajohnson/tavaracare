// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { GUIDE_REELS, buildScreeningReel } from "../guideReel";
import { findBannedWords } from "../caption";
import { containsUnsafe } from "../redact";

describe("guide reels", () => {
  test("family and caregiver guides end with the fill-in / care village message", () => {
    expect(GUIDE_REELS[0].caption).toContain("care village");
    expect(GUIDE_REELS[1].caption).toContain("day off");
  });
  test("guide copy has no banned words or dashes", () => {
    for (const r of GUIDE_REELS) {
      // The agency reel is business-facing, so naming "agency" is allowed there only.
      const banned = findBannedWords(r.caption).filter((w) => !(r.id === "agency_guide" && w === "agency"));
      expect(banned).toEqual([]);
      expect(/[\u2013\u2014]/.test(r.caption)).toBe(false);
    }
  });
  test("agency reel covers care plans, dispatch, shifts, medication and payment records", () => {
    const r = GUIDE_REELS.find((x) => x.id === "agency_guide")!;
    for (const w of ["Care plans", "Dispatch", "Shifts", "Medication", "Payment records"]) expect(r.caption).toContain(w);
  });
  test("screening reel uses the code, never a name", () => {
    const r = buildScreeningReel("TV-2611-E28", "East-West Corridor", [{ set_title: "Opening rapport", summary: "This caregiver is patient. Kind. Third." }]);
    expect(r.caption).toContain("TV-2611-E28");
    expect(containsUnsafe(r.caption)).toBeNull();
  });
  test("screening sentences with diagnosis wording are left out", () => {
    const r = buildScreeningReel("TV-1", "", [{ set_title: "Experience", summary: "She has cared for people with dementia. She is reliable." }]);
    expect(containsUnsafe(r.caption)).toBeNull();
    expect(r.caption).toContain("She is reliable.");
  });
});

import { slideSeconds as _ss, bodyBullets as _bb, slideAt as _sa, guideDuration as _gd } from "../guideReel";
describe("guide reel reading time and bullets", () => {
  test("wordier slides stay on screen longer", () => {
    expect(_ss({ title: "Hi" })).toBeLessThan(_ss({ title: "Hi", body: "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen" }));
  });
  test("each slide shows for at least 3 seconds and at most 7 on auto", () => {
    expect(_ss({ title: "Hi" })).toBeGreaterThanOrEqual(3);
    expect(_ss({ title: "x ".repeat(200) })).toBe(7);
  });
  test("admin-set seconds override auto timing", () => {
    expect(_ss({ title: "x ".repeat(200), seconds: 4 })).toBe(4);
  });
  test("body sentences become bullets", () => {
    expect(_bb("Pay by bank transfer. Once confirmed, details open.")).toEqual(["Pay by bank transfer", "Once confirmed, details open"]);
  });
  test("slideAt follows variable timing", () => {
    const reel = { id: "x", title: "x", caption: "", slides: [{ title: "a" }, { title: "b" }] } as never;
    expect(_sa(reel, _gd(reel) - 0.01).index).toBe(1);
    expect(_sa(reel, 0).index).toBe(0);
  });
});

import { OPEN_PROFILE_GUIDE as _OP } from "../../professional/openProfile";
test("caregiver guide explains both Open profile paths from the shared rules", () => {
  const cg = GUIDE_REELS.find((r) => r.slides.some((s) => s.kicker === "For caregivers"))!;
  const text = cg.slides.map((s) => s.body).join(" ");
  expect(text).toContain(_OP.withIt); expect(text).toContain(_OP.withoutIt);
});
