// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { sortProfessionalSteps } from "../stepDefinitions";
import { isScreeningDone } from "../completionCheckers";

describe("professional journey", () => {
  test("screening follows registration, onboarding follows references", () => {
    const ids = sortProfessionalSteps([1,2,3,4,5,6,7,8,9,10].map(id => ({ id }))).map(s => s.id);
    expect(ids.indexOf(6)).toBe(ids.indexOf(2) + 1);
    expect(ids.indexOf(10)).toBe(ids.indexOf(5) + 1);
  });
  test("Open profile follows screening, day-off cover follows onboarding", () => {
    const ids = sortProfessionalSteps([1,2,3,4,5,6,7,8,9,10,11,12].map(id => ({ id }))).map(s => s.id);
    expect(ids.indexOf(11)).toBe(ids.indexOf(6) + 1);
    expect(ids.indexOf(12)).toBe(ids.indexOf(10) + 1);
  });
  test("one completed question set marks screening done", () => {
    expect(isScreeningDone([], [{ status: "completed" }, { status: "pending" }])).toBe(true);
    expect(isScreeningDone([], [{ status: "pending" }])).toBe(false);
  });
});
