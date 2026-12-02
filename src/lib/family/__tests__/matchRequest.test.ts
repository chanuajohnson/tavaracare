// @ts-ignore bun test runner types
import { expect, test } from "bun:test";
import { isFamilyMatchRequest } from "../matchRequest";

test("family match requests are distinct from existing chat and automated matches", () => {
  expect(isFamilyMatchRequest("[Family match request] Our family would like to discuss care.")).toBe(true);
  expect(isFamilyMatchRequest("Hello, can we chat?")).toBe(false);
});