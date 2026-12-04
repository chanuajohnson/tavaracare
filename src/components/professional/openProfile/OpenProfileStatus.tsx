import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { fmtDate, nextRenewal } from "@/lib/billing/planPeriod";
import { openProfilePriceLabel, type OpenProfileRow } from "@/lib/professional/openProfile";
import { Eye } from "lucide-react";
import { MatchOutlook } from "@/components/shared/MatchOutlook";
import { useContactTrial } from "@/hooks/professional/useContactTrial";
import { Button } from "@/components/ui/button";

export const scrollToOpenProfile = () => {
  const el = document.getElementById("open-profile") || document.getElementById("document-open-profile");
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
};

/** Top-of-dashboard summary for caregivers: free (anonymous) or paid Open profile with dates. */
export function OpenProfileStatus() {
  const { user } = useAuth();
  const trial = useContactTrial(user?.id);
  const { data: row } = useQuery({
    queryKey: ["open-profile", user?.id], enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await (supabase.from("caregiver_open_profile") as any).select("*").eq("professional_id", user.id).maybeSingle();
      if (error) throw error;
      return (data as OpenProfileRow) ?? null;
    },
  });
  const active = row?.status === "active";
  const paidAt = (row as any)?.paid_at as string | null | undefined;
  return (
    <section aria-label="Your plan" className="mt-6 mb-4 rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-3" data-testid="open-profile-status">
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      <Eye className="h-5 w-5 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">Your plan: {active ? "Paid: Open profile" : trial.state === "active" ? "Free contact trial active" : trial.state === "pending" ? "Free contact trial awaiting approval" : row?.status === "requested" ? "Open profile: waiting for payment" : "Free (anonymous profile)"}</p>
        <p className="text-sm text-muted-foreground">
          {active
            ? `${openProfilePriceLabel()} · Started ${fmtDate(paidAt)} · Renews ${fmtDate(nextRenewal(paidAt))}. Signed-in families see your contact details and documents now.`
            : "Paid families can review screening and contact you. Early reference and certificate access requires your Open profile subscription; active care teams keep verification access."}
        </p>
      </div>
      <Button variant="link" onClick={scrollToOpenProfile} className="h-auto whitespace-normal shrink-0 text-left">{active ? "Details" : trial.state === "active" ? "Your trial is active" : "Open profile or free trial"}</Button>
    </div>
    {!active && trial.state === "active" && <p className="text-sm">Contact-only trial ends {new Date(trial.data?.expires_at ?? "").toLocaleString()}. Private-record access is unchanged.</p>}
    {!active && <MatchOutlook kind="caregiver" />}
    </section>
  );
}
