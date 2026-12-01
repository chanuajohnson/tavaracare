// @ts-ignore bun test runner types
import { describe, expect, test } from "bun:test";
import { normalizeWhatsApp } from "../phone";
describe("WhatsApp number is required and valid", () => {
  test("local 7-digit number gets 1868", () => expect(normalizeWhatsApp("555 1234")).toBe("+18685551234"));
  test("868 number gets +1", () => expect(normalizeWhatsApp("868-555-1234")).toBe("+18685551234"));
  test("empty or too short is rejected", () => { expect(normalizeWhatsApp("")).toBeNull(); expect(normalizeWhatsApp("12345")).toBeNull(); });
});
