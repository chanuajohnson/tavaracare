// @ts-ignore bun test runner types
import { describe, expect, it } from "bun:test";
import { areaAllowed, workAreaOptions } from "../workAreas";
import { TRINIDAD_TOBAGO_LOCATIONS } from "../../../constants/locations";

describe("exact caregiver work areas", () => {
  it("uses the family location values, including Maloney", () => {
    expect(workAreaOptions.map(area => area.value)).toEqual(TRINIDAD_TOBAGO_LOCATIONS.map(area => area.value));
    expect(workAreaOptions.find(area => area.value === "maloney")?.town).toBe("Maloney");
  });
  it("does not match Maloney when only Arima is selected", () => {
    expect(areaAllowed("maloney", ["arima"], [])).toBe(false);
    expect(areaAllowed("arima", ["arima"], [])).toBe(true);
  });
  it("always honours Kneisha's Maloney exclusion", () => {
    expect(areaAllowed("maloney", null, ["maloney"])).toBe(false);
    expect(areaAllowed("maloney", ["maloney", "arima"], ["maloney"])).toBe(false);
  });
  it("never treats a missing town or broad corridor as confirmed travel willingness", () => {
    expect(areaAllowed(null, ["arima"], [])).toBe(false);
    expect(areaAllowed("east_west_corridor", ["arima"], [])).toBe(false);
    expect(areaAllowed(null, null, ["maloney"])).toBe(false);
  });
  it("preserves legacy eligibility until exact choices are confirmed", () => {
    expect(areaAllowed("arima", null, [])).toBe(true);
    expect(areaAllowed(null, null, [])).toBe(true);
  });
});