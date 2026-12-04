// @ts-ignore bun test runner types
import { expect, test } from "bun:test";
import { normalizeWhatsApp } from "../matchChat";
test("local T&T number gets 1868", () => expect(normalizeWhatsApp("786-5357")).toBe("18687865357"));
test("868 number gets 1", () => expect(normalizeWhatsApp("(868) 786-5357")).toBe("18687865357"));
test("missing number gives null", () => expect(normalizeWhatsApp("")).toBeNull());
