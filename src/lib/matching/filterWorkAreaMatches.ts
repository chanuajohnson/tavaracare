import { supabase } from "@/integrations/supabase/client";

/** Only eligibility changes here; order, scores and active-care membership stay intact. */
export async function filterWorkAreaMatches<T extends { id: string }>(matches: T[], viewerId: string) {
  if (!matches.length) return matches;
  const { data, error } = await supabase.rpc("get_work_area_match_eligibility", { _other_ids: matches.map(m => m.id), _viewer_id: viewerId });
  if (error) throw error;
  const eligible = new Set((data ?? []).filter(row => row.eligible).map(row => row.other_id));
  return matches.filter(match => eligible.has(match.id));
}