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
  const { data: best } = useQuery({
    queryKey: ["best-match-preview", kind, user?.id], enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as any)("get_my_best_match_preview", { _user_id: getViewAs()?.userId ?? null });
      if (error) throw error;
      return (data ?? null) as Record<string, any> | null;
    },
  });
  if (isError) return <p className="text-xs text-muted-foreground">Match counts are not available right now. Please refresh in a moment.</p>;
  if (!data) return null;
  const area = kind === "family" && data.community
    ? `${data.community} and ${data.region || "surrounding communities"}`
    : data.region || "your area";
  const rows: Row[] = kind === "caregiver"
    ? [
        { label: `families in ${area} are looking for care`, value: data.families_in_area },
        { label: "of them need the days and hours you're free", value: data.schedule_match },
        { label: "need care you've listed", value: data.care_match },
        { label: "families have chosen a paid plan and can contact caregivers", value: data.paid_families },
      ]
    : [
        { label: `available caregivers list ${area} or are based in that region`, value: data.caregivers_in_area },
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
      <BestMatch kind={kind} best={best} />
      {kind === "family" && <p className="text-xs text-muted-foreground">Based on your loved one's care location, not your contact address. Confirm travel and hours with each caregiver.</p>}
      {!data.region && <p className="text-xs text-muted-foreground">Where will your loved one receive care? Add their town to your care assessment.</p>}
      <p className="text-xs text-muted-foreground">These are counts only, with no names. Tavara does not guarantee a match or work. Families and caregivers decide for themselves who to contact.</p>
    </div>
  );
}

const nice = (v: string) => v.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

/** Anonymous top result from the automatic matching: no names, no contact details. */
function BestMatch({ kind, best }: { kind: "caregiver" | "family"; best?: Record<string, any> | null }) {
  if (!best) return null;
  if (!best.total) return (
    <p className="text-xs text-muted-foreground border-t pt-2">Our automatic matching has not paired you with a {kind === "caregiver" ? "family" : "caregiver"} yet. Keep your profile complete so it can.</p>
  );
  const details: string[] = kind === "caregiver"
    ? [best.region && `Area: ${best.region}`, (best.care?.length ? `Care needed: ${best.care.slice(0, 3).map(nice).join(", ")}` : ""), (best.needs?.length ? `Conditions: ${best.needs.slice(0, 2).map(nice).join(", ")}` : "")].filter(Boolean)
    : [best.professional_type && `Type: ${nice(best.professional_type)}`, best.experience && `Experience: ${best.experience} years`, best.region && `Area: ${best.region}`, `Screening sets answered: ${best.screening_sets_done ?? 0} of 6`, best.open_profile ? "Open profile is on" : ""].filter(Boolean);
  return (
    <div className="border-t pt-2 space-y-1" data-testid="best-match-preview">
      <p className="text-sm font-semibold">Your best match right now{best.score != null ? ` · ${best.score}% fit` : ""}</p>
      <p className="text-xs text-muted-foreground">Our automatic matching found {best.total} {kind === "caregiver" ? "family" : "caregiver"}{best.total === 1 ? "" : "s"} for you. Top one, shown without names:</p>
      <ul className="list-disc pl-5 text-sm">{details.map((d) => <li key={d}>{d}</li>)}</ul>
      <p className="text-xs text-muted-foreground">{kind === "caregiver"
        ? "Paying does not give you a job. Families choose and arrange care directly. Open profile lets this family and others see your contact details and documents so they can vet you."
        : "Paying does not place a caregiver with you. It opens contact details so you can vet and arrange care directly."}</p>
    </div>
  );
}
