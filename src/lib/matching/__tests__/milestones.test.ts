// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { hoursMayNotMatch, milestoneLabel } from "../milestones";
describe("match milestones", () => {
  it("warns on low hours overlap but not on good overlap or unknown", () => {
    expect(hoursMayNotMatch(0)).toBe(true);
    expect(hoursMayNotMatch(39)).toBe(true);
    expect(hoursMayNotMatch(40)).toBe(false);
    expect(hoursMayNotMatch(undefined)).toBe(false);
  });
  it("labels hours mismatch plainly", () => expect(milestoneLabel("not_a_fit_hours")).toBe("Not a fit: hours don't match"));
});
