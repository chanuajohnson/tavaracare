// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { activeLayer, hasAccess, getLayer } from "../familyLayers";

const row = (layer: any, status: any) => ({ family_id: "f", layer, status });

describe("family layers", () => {
  test("prices match the agreed amounts", () => {
    expect(getLayer("diy")?.priceTtd).toBe("$169.85 TTD");
    expect(getLayer("app_tools")?.priceUsd).toBe("$50 USD");
    expect(getLayer("coordination")?.priceTtd).toBe("From $1,019 TTD");
  });
  test("nothing unlocks before admin marks payment", () => {
    expect(activeLayer(row("coordination", "requested"))).toBeNull();
    expect(hasAccess(row("app_tools", "requested"), "diy")).toBe(false);
  });
  test("higher layers include lower ones", () => {
    expect(hasAccess(row("app_tools", "active"), "diy")).toBe(true);
    expect(hasAccess(row("diy", "active"), "app_tools")).toBe(false);
    expect(hasAccess(row("coordination", "active"), "app_tools")).toBe(true);
  });
});
