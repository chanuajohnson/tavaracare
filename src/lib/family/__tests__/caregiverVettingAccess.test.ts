// @ts-ignore bun test runner types
import { expect, test } from "bun:test";
import { createClient } from "@supabase/supabase-js";

// Runs against the connected project's public API without any signed-in session.
const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Public Supabase configuration is required for access regression tests");
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const unknownId = "00000000-0000-0000-0000-000000000000";

test("signed-out callers cannot list screening sessions", async () => {
  const { data, error } = await client.from("screening_sessions").select("id").limit(1);
  expect(error !== null || (Array.isArray(data) && data.length === 0)).toBe(true);
});

test("signed-out callers cannot obtain family vetting details", async () => {
  const { error } = await client.rpc("get_caregiver_vetting_details", { p_caregiver: unknownId });
  expect(error?.code).toBe("42501");
});

test("signed-out callers cannot set engagement readiness", async () => {
  const { error } = await client.rpc("set_caregiver_engagement_ready", { p_caregiver: unknownId, p_ready: true });
  expect(error?.code).toBe("42501");
});

test("a private screening link must have a valid token to read", async () => {
  const { data, error } = await client.rpc("get_screening_session_by_token", { p_token: unknownId });
  expect(error).toBeNull();
  expect(data).toBeNull();
});

test("an invalid token cannot save or complete a screening", async () => {
  const { error } = await client.rpc("save_screening_session_by_token", { p_token: unknownId, p_responses: [], p_complete: true });
  expect(error?.code).toBe("42501");
});

test("signed-out callers cannot send a match request", async () => {
  const { error } = await client.rpc("request_caregiver_match", { p_caregiver: unknownId });
  expect(error?.code).toBe("42501");
});

test("signed-out callers cannot list requesting family profiles", async () => {
  const { error } = await client.rpc("get_requesting_family_profiles");
  expect(error?.code).toBe("42501");
});