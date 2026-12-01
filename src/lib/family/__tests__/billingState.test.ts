// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { billingState } from "../familyLayers";

describe("billingState", () => {
  it("is setup while no caregiver is active", () => {
    expect(billingState({ family_id: "f", layer: "diy", status: "requested" }, false)).toBe("setup");
  });
  it("is billing_due once care is running and not paid", () => {
    expect(billingState(null, true)).toBe("billing_due");
  });
  it("is paid when an admin confirmed payment", () => {
    expect(billingState({ family_id: "f", layer: "app_tools", status: "active" }, true)).toBe("paid");
  });
});
