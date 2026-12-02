// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { isOpenProfile, openProfilePriceLabel } from "../openProfile";
describe("open profile", () => {
  it("only opens after admin marks active", () => {
    expect(isOpenProfile({ professional_id: "a", status: "requested" })).toBe(false);
    expect(isOpenProfile({ professional_id: "a", status: "ended" })).toBe(false);
    expect(isOpenProfile(null)).toBe(false);
    expect(isOpenProfile({ professional_id: "a", status: "active" })).toBe(true);
  });
  it("keeps the caregiver subscription at 25 USD / 169 TTD monthly", () => {
    expect(openProfilePriceLabel()).toBe("$169 TTD ($25 USD) a month");
  });
});
