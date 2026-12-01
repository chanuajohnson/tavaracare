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
      expect(findBannedWords(r.caption)).toEqual([]);
      expect(/[\u2013\u2014]/.test(r.caption)).toBe(false);
    }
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
