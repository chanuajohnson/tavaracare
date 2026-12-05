import { assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { requireAdmin, requireDeletableTarget } from "./deletePermissions.ts";

Deno.test("deletion requires a protected admin role and denies lookup errors", () => {
  requireAdmin({ role: "admin" }, null);
  assertThrows(() => requireAdmin(null, null));
  assertThrows(() => requireAdmin({ role: "user" }, null));
  assertThrows(() => requireAdmin({ role: "admin" }, new Error("lookup failed")));
});
Deno.test("admins cannot remove themselves or another admin", () => {
  assertThrows(() => requireDeletableTarget("admin", "admin", null));
  assertThrows(() => requireDeletableTarget("admin", "other", { role: "admin" }));
  requireDeletableTarget("admin", "caregiver", null);
});