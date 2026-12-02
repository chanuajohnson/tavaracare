import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { getViewAs } from "@/lib/admin/viewAs";

type Row = { label: string; value: number | undefined };

/** Count-only, no-names outlook shown before payment so expectations are honest. */
export function MatchOutlook({ kind }: { kind: "caregiver" | "family" }) {
  const { user } = useAuth();
  const fn = kind === "caregiver" ? "get_caregiver_match_outlook" : "get_family_match_outlook";
  const { data, isError } = useQuery({
    queryKey: ["match-outlook", kind, user?.id], enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)(fn, { _user_id: getViewAs()?.userId ?? null });
      if (error) throw error;
      return (data ?? null) as Record<string, any> | null;
    },
  });
  if (isError) return <p className="text-xs text-muted-foreground">Match counts are not available right now. Please refresh in a moment.</p>;
  if (!data) return null;
  const area = data.region || "your area";
  const rows: Row[] = kind === "caregiver"
    ? [
        { label: `families in ${area} are looking for care`, value: data.families_in_area },
        { label: "of them need the days and hours you're free", value: data.schedule_match },
        { label: "need care you've listed", value: data.care_match },
        { label: "families have chosen a paid plan and can contact caregivers", value: data.paid_families },
      ]
    : [
        { label: `caregivers are available in ${area}`, value: data.caregivers_in_area },
        { label: "match your schedule", value: data.schedule_match },
        { label: "have finished screening and references", value: data.screened },
        { label: "have Open profile on, so you can see their contact details right away", value: data.open_profile },
      ];
  return (
    <div className="rounded-md border bg-background p-3 space-y-2" data-testid="match-outlook">
      <p className="text-sm font-semibold">Who matches what you told us today</p>
      <ul className="space-y-1">
        {rows.map(r => (
          <li key={r.label} className="flex items-baseline gap-2 text-sm">
            <span className="min-w-8 text-lg font-bold text-primary">{r.value ?? 0}</span>
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
      {!data.region && <p className="text-xs text-muted-foreground">Add your town to your profile so we can count people near you.</p>}
      <p className="text-xs text-muted-foreground">These are counts only, with no names. Tavara does not guarantee a match or work. Families and caregivers decide for themselves who to contact.</p>
    </div>
  );
}
