// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { contactTrialState, type ContactTrialRow } from "../contactTrial";
import { isOpenProfile } from "../openProfile";

const start = "2026-12-04T15:00:00Z";
const end = "2026-12-11T15:00:00Z";
const trial: ContactTrialRow = { professional_id: "caregiver", status: "active", requested_at: "2026-12-03T15:00:00Z", approved_at: start, expires_at: end };
describe("one-time contact trial display", () => {
  it("requires manual approval before contact access starts", () => {
    expect(contactTrialState({ ...trial, status: "requested", approved_at: null, expires_at: null }, Date.parse(start))).toBe("pending");
    expect(contactTrialState(trial, Date.parse(start) - 1)).not.toBe("active");
    expect(contactTrialState(trial, Date.parse(start))).toBe("active");
  });
  it("lasts seven days from approval and closes at the exact expiry", () => {
    expect(Date.parse(end) - Date.parse(start)).toBe(7 * 24 * 60 * 60 * 1000);
    expect(contactTrialState(trial, Date.parse(end) - 1)).toBe("active");
    expect(contactTrialState(trial, Date.parse(end))).toBe("expired");
  });
  it("does not offer another trial once a request exists", () => {
    expect(contactTrialState(null)).toBe("available");
    expect(contactTrialState({ ...trial, status: "declined" })).toBe("declined");
    expect(contactTrialState(trial, Date.parse(end) + 1)).not.toBe("available");
  });
  it("does not activate a pending paid Open profile", () => {
    expect(contactTrialState(trial, Date.parse(start))).toBe("active");
    expect(isOpenProfile({ professional_id: "caregiver", status: "requested" })).toBe(false);
  });
  it("family requests also wait for manual approval", () => {
    const family: ContactTrialRow = { family_id: "family", status: "requested", requested_at: start, approved_at: null, expires_at: null };
    expect(contactTrialState(family, Date.parse(start))).toBe("pending");
  });
  it("an admin-started family trial begins on activation and ends after seven days", () => {
    const family: ContactTrialRow = { family_id: "family", status: "active", requested_at: start, approved_at: start, expires_at: end };
    expect(contactTrialState(family, Date.parse(start))).toBe("active");
    expect(contactTrialState(family, Date.parse(end))).toBe("expired");
  });
});