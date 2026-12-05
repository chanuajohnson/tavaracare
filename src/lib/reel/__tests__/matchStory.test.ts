// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { buildMatchStoryReel } from "../guideReel";
const need = { requestRef: "TV-F1", area: "Diego Martin", careTypes: ["Personal care"], schedule: "weekday_evening_6pm_6am" };
const cg = { requestRef: "TV-C1", area: "Arima area", qualifications: ["Professional caregiver"], schedule: "mon_fri_8am_4pm" };
describe("match alert reel", () => {
  it("hours mismatch shows both sides still open", () => {
    const r = buildMatchStoryReel("not_a_fit_hours", need, cg);
    expect(r.slides.filter((s) => s.kicker === "Still open").length).toBe(2);
    expect(r.caption).toContain("never guaranteed");
  });
  it("successful contact does not say still open", () => {
    const r = buildMatchStoryReel("contacted", need, cg);
    expect(r.slides.some((s) => s.kicker === "Still open")).toBe(false);
  });
});
