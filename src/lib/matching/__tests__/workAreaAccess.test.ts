// @ts-ignore bun test runner types
import { expect, test } from "bun:test";
import { createClient } from "@supabase/supabase-js";

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Public Supabase configuration is required");
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
test("signed-out callers cannot read caregivers' work-area choices", async () => {
  const { error } = await client.from("caregiver_work_areas").select("professional_id").limit(1);
  expect(error?.code).toBe("42501");
});
test("signed-out callers cannot request another person's match eligibility", async () => {
  const { error } = await client.rpc("get_work_area_match_eligibility", { _other_ids: [], _viewer_id: "ae12a538-e010-4374-be19-ab59346d3916" });
  expect(error?.code).toBe("42501");
});
test("the live server excludes Maloney even when selected as willing", async () => {
  const { data, error } = await client.rpc("work_area_allowed", { _area: "maloney", _allowed: ["arima", "maloney"], _excluded: ["maloney"] });
  expect(error).toBeNull();
  expect(data).toBe(false);
});
test("the live server includes only the exact selected town", async () => {
  const selected = await client.rpc("work_area_allowed", { _area: "arima", _allowed: ["arima"], _excluded: [] });
  const nearby = await client.rpc("work_area_allowed", { _area: "maloney", _allowed: ["arima"], _excluded: [] });
  expect(selected.error).toBeNull();
  expect(nearby.error).toBeNull();
  expect(selected.data).toBe(true);
  expect(nearby.data).toBe(false);
});