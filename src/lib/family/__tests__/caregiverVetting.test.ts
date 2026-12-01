// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { canReviewDocument, screeningAnswerText } from "../caregiverVetting";

describe("family vetting document stages", () => {
  test("paid families can review certificates and police certificates before engagement", () => {
    expect(canReviewDocument("family_paid", "vetting", "certificate")).toBe(true);
    expect(canReviewDocument("family_paid", "vetting", "police_certificate")).toBe(true);
  });
  test("ID stays hidden until ready to engage", () => {
    expect(canReviewDocument("family_paid", "vetting", "identification")).toBe(false);
    expect(canReviewDocument("family_paid", "ready_to_engage", "identification")).toBe(true);
  });
  test("legacy police certificate category stays available to paid and Open profile families", () => {
    expect(canReviewDocument("family_paid", "vetting", "background_check")).toBe(true);
    expect(canReviewDocument("open_profile", "vetting", "background_check")).toBe(true);
    expect(canReviewDocument("locked", "ready_to_engage", "background_check")).toBe(false);
  });
  test("Open profile permits early vetting but not early ID", () => {
    expect(canReviewDocument("open_profile", "vetting", "certificate")).toBe(true);
    expect(canReviewDocument("open_profile", "vetting", "police_certificate")).toBe(true);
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
  test("unknown document categories are not exposed to families", () => {
    expect(canReviewDocument("family_paid", "ready_to_engage", "private_note")).toBe(false);
  });
});

test("screening review uses the submitted answer or its transcript", () => {
  expect(screeningAnswerText({ question: "Q", text_response: " Written answer ", transcript: "Voice answer" })).toBe("Written answer");
  expect(screeningAnswerText({ question: "Q", text_response: "", transcript: " Voice answer " })).toBe("Voice answer");
  expect(screeningAnswerText({ question: "Q", text_response: null, transcript: null })).toBe("");
});