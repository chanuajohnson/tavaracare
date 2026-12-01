// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { caregiverFoundMode } from "../caregiverFoundNudge";

describe("caregiver-found nudge coordination eligibility", () => {
  test("only active Tavara coordinates gets coordinator-led wording", () => {
    expect(caregiverFoundMode({ layer: "coordination", status: "active" })).toBe("coordination");
  });
  test("DIY and app tools use family-led wording even after payment", () => {
    expect(caregiverFoundMode({ layer: "diy", status: "active" })).toBe("family_led");
    expect(caregiverFoundMode({ layer: "app_tools", status: "active" })).toBe("family_led");
  });
  test("requested coordination and no layer must not promise Tavara coordination", () => {
    expect(caregiverFoundMode({ layer: "coordination", status: "requested" })).toBe("family_led");
    expect(caregiverFoundMode(null)).toBe("family_led");
    expect(caregiverFoundMode()).toBe("family_led");
  });
});