// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { canReviewDocument, canReviewMaterials, screeningAnswerText } from "../caregiverVetting";

describe("family vetting document stages", () => {
  test("paid membership alone does not release early certificates, police certificates or references", () => {
    expect(canReviewDocument("family_paid", "vetting", "certificate")).toBe(false);
    expect(canReviewDocument("family_paid", "vetting", "police_certificate")).toBe(false);
    expect(canReviewMaterials("family_paid")).toBe(false);
  });
  test("ID stays hidden until ready to engage", () => {
    expect(canReviewDocument("family_paid", "vetting", "identification")).toBe(false);
    expect(canReviewDocument("family_paid", "ready_to_engage", "identification")).toBe(true);
  });
  test("legacy police certificate category stays available to paid and Open profile families", () => {
    expect(canReviewDocument("family_paid", "vetting", "background_check", true)).toBe(true);
    expect(canReviewDocument("open_profile", "vetting", "background_check", true)).toBe(true);
    expect(canReviewDocument("locked", "ready_to_engage", "background_check")).toBe(false);
  });
  test("Open profile permits early vetting but not early ID", () => {
    expect(canReviewDocument("open_profile", "vetting", "certificate", true)).toBe(true);
    expect(canReviewDocument("open_profile", "vetting", "police_certificate", true)).toBe(true);
    expect(canReviewDocument("open_profile", "vetting", "identification")).toBe(false);
    expect(canReviewDocument("open_profile", "ready_to_engage", "identification")).toBe(true);
  });
  test("locked families cannot review documents at either stage", () => {
    for (const stage of ["vetting", "ready_to_engage"] as const) {
      for (const type of ["certificate", "police_certificate", "identification"]) {
        expect(canReviewDocument("locked", stage, type)).toBe(false);
      }
    }
  });
  test("admin access stays available", () => {
    expect(canReviewDocument("admin", "vetting", "identification")).toBe(true);
  });
  test("active care teams keep reference and certificate verification without a caregiver subscription", () => {
    expect(canReviewMaterials("family_paid", false, true)).toBe(true);
    expect(canReviewDocument("family_paid", "ready_to_engage", "certificate", false, true)).toBe(true);
    expect(canReviewDocument("family_paid", "ready_to_engage", "background_check", false, true)).toBe(true);
    expect(canReviewDocument("family_paid", "ready_to_engage", "identification", false, true)).toBe(true);
  });
  test("caregiver release opens references but cannot bypass family access or early ID privacy", () => {
    expect(canReviewMaterials("family_paid", true)).toBe(true);
    expect(canReviewMaterials("locked", true, true)).toBe(false);
    expect(canReviewDocument("family_paid", "vetting", "identification", true)).toBe(false);
    expect(canReviewDocument("family_paid", "ready_to_engage", "certificate", false)).toBe(false);
  });
  test("unknown document categories are not exposed to families", () => {
    expect(canReviewDocument("family_paid", "ready_to_engage", "private_note")).toBe(false);
  });
});

test("screening review uses the submitted answer or its transcript", () => {
  expect(screeningAnswerText({ question: "Q", text_response: " Written answer ", transcript: "Voice answer" })).toBe("Written answer");
  expect(screeningAnswerText({ question: "Q", text_response: "", transcript: " Voice answer " })).toBe("Voice answer");
  expect(screeningAnswerText({ question: "Q", text_response: null, transcript: null })).toBe("");
});