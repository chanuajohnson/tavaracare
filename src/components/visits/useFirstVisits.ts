import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import type { FirstVisit } from "@/lib/family/firstVisit";

export function useFirstVisits() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const queryKey = ["first-visits", user?.id];
  const query = useQuery({
    queryKey, enabled: Boolean(user?.id),
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("list_my_first_visits");
      if (error) throw error;
      return (data ?? []) as FirstVisit[];
    },
  });
  return { ...query, refresh: () => qc.invalidateQueries({ queryKey }) };
}

export async function updateFirstVisit(id: string, status: string, note?: string) {
  const { error } = await (supabase.rpc as any)("update_first_visit", { p_id: id, p_status: status, p_note: note ?? null });
  if (error) throw error;
}
