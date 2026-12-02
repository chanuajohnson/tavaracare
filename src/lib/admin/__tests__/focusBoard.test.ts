// @ts-ignore bun test runner types
import { expect, test } from "bun:test";
import { stageOf, mailtoFor, type FocusPerson } from "../focusBoard";
const base: FocusPerson = { id: "1", role: "family", full_name: "Robert Lee wing", email: "r@x.com", phone: null, address: null, care_types: null, created_at: "" };
test("family with only a sign-up is at sign-up", () => expect(stageOf(base)).toBe("fam_signup"));
test("family who chose a plan but has not paid needs payment confirmation", () => expect(stageOf({ ...base, address: "a", care_types: ["x"], layerStatus: "requested" })).toBe("fam_layer_requested"));
test("paid family with an active caregiver is active", () => expect(stageOf({ ...base, layerStatus: "active", activeTeam: 1 })).toBe("fam_active"));
test("caregiver with docs, 2 references and screening is ready", () => expect(stageOf({ ...base, role: "professional", docs: 3, references: 2, screeningDone: true })).toBe("cg_ready"));
test("caregiver who requested Open profile awaits payment", () => expect(stageOf({ ...base, role: "professional", openProfile: "requested" })).toBe("cg_open_requested"));
test("email nudge uses first name and no email means no link", () => {
  expect(decodeURIComponent(mailtoFor(base)!)).toContain("Hi Robert,");
  expect(mailtoFor({ ...base, email: null })).toBeNull();
});
