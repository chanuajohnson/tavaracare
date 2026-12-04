// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { allSafetyChecksDone, SAFETY_CHECKS, whatsAppLink, isOpenVisit } from "../firstVisit";

describe("first visit planning", () => {
  it("needs every safety check ticked before a family can send a visit plan", () => {
    const all = Object.fromEntries(SAFETY_CHECKS.map(c => [c.id, true]));
    expect(allSafetyChecksDone(all)).toBe(true);
    expect(allSafetyChecksDone({ ...all, references: false })).toBe(false);
    expect(allSafetyChecksDone({})).toBe(false);
  });
  it("adds the Trinidad and Tobago prefix to local WhatsApp numbers", () => {
    expect(whatsAppLink("786-5357", "hi")).toBe("https://wa.me/18687865357?text=hi");
    expect(whatsAppLink("", "hi")).toBeNull();
  });
  it("treats cancelled and finished visits as closed", () => {
    expect(isOpenVisit("proposed")).toBe(true);
    expect(isOpenVisit("cancelled")).toBe(false);
    expect(isOpenVisit("completed")).toBe(false);
  });
});
