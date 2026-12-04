// @ts-ignore bun test runner types
import { expect, test } from "bun:test";
import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Public Supabase configuration is required");
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const unknownId = "00000000-0000-0000-0000-000000000000";

test("signed-out callers cannot request a contact trial", async () => {
  const { error } = await client.rpc("request_my_contact_trial");
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot approve a seven-day trial", async () => {
  const { error } = await client.rpc("review_contact_trial", { _professional_id: unknownId, _approve: true });
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot read contact-trial records", async () => {
  const { error } = await client.from("caregiver_contact_trials").select("professional_id").limit(1);
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot get family WhatsApp contact", async () => {
  const { error } = await client.rpc("get_match_chat_access", { _other_id: unknownId });
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot request a family contact trial", async () => {
  const { error } = await client.rpc("request_my_family_contact_trial");
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot approve a family contact trial", async () => {
  const { error } = await client.rpc("review_family_contact_trial", { _family_id: unknownId, _approve: true });
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot read family trial records", async () => {
  const { error } = await client.from("family_contact_trials").select("family_id").limit(1);
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot start someone else's trial as admin", async () => {
  const { error } = await client.rpc("admin_start_contact_trial", { _user_id: unknownId, _kind: "professional" });
  expect(error?.code).toBe("42501");
});