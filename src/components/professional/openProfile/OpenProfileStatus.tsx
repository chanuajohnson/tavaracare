import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { fmtDate, nextRenewal } from "@/lib/billing/planPeriod";
import { openProfilePriceLabel, type OpenProfileRow } from "@/lib/professional/openProfile";
import { Eye } from "lucide-react";

/** Top-of-dashboard summary for caregivers: free (anonymous) or paid Open profile with dates. */
export function OpenProfileStatus() {
  const { user } = useAuth();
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
    <div className="mb-4 rounded-lg border bg-card p-4 flex flex-col sm:flex-row sm:items-center gap-3" data-testid="open-profile-status">
      <Eye className="h-5 w-5 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">Your plan: {active ? "Paid: Open profile" : row?.status === "requested" ? "Open profile: waiting for payment" : "Free (anonymous profile)"}</p>
        <p className="text-sm text-muted-foreground">
          {active
            ? `${openProfilePriceLabel()} · Started ${fmtDate(paidAt)} · Renews ${fmtDate(nextRenewal(paidAt))}. Signed-in families see your contact details and documents now.`
            : "Paid families can review screening and contact you. Early reference and certificate access requires your Open profile subscription; active care teams keep verification access."}
        </p>
      </div>
      <a href="#open-profile" className="text-sm font-medium text-primary underline shrink-0">{active ? "Details" : "See Open profile"}</a>
    </div>
  );
}
