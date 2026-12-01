// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { nextRenewal } from "../planPeriod";
describe("monthly renewal", () => {
  test("renews one month after payment", () => {
    expect(nextRenewal("2026-12-01T12:00:00Z")!.getMonth()).toBe(0);
  });
  test("no payment means no renewal date", () => {
    expect(nextRenewal(null)).toBeNull();
  });
  test("a 1 December 2026 payment renews on 1 January 2027", () => {
    const renewal = nextRenewal("2026-12-01T12:47:32.413Z");
    expect(renewal?.toISOString()).toBe("2027-01-01T12:47:32.413Z");
  });
  test("month end clamps instead of overflowing", () => {
    const r = nextRenewal("2026-01-31T12:00:00");
    expect(r!.getMonth()).toBe(1);
  });
});
