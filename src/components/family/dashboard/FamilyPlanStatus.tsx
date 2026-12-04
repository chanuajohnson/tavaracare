import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { getLayer, type FamilyLayerRow } from "@/lib/family/familyLayers";
import { fmtDate, nextRenewal } from "@/lib/billing/planPeriod";
import { familyLayerKey } from "./FamilyLayerCard";
import { CreditCard } from "lucide-react";
import { useContactTrial } from "@/hooks/professional/useContactTrial";
import { Button } from "@/components/ui/button";

/** Top-of-dashboard summary: free or paid, which layer, start and renewal dates. */
export function FamilyPlanStatus({ embedded = false }: { embedded?: boolean }) {
  const { user } = useAuth();
  const trial = useContactTrial(user?.id, "family");
  const { data: row } = useQuery({
    queryKey: familyLayerKey(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await (supabase.from("family_layer_access") as any).select("*").eq("family_id", user.id).maybeSingle();
      if (error) throw error;
      return (data as FamilyLayerRow) ?? null;
    },
  });
  const layer = getLayer(row?.layer);
  const paid = row?.status === "active";
  const label = paid ? `Paid: ${layer?.name}` : trial.state === "active" ? "Free contact trial active" : trial.state === "pending" ? "Free contact trial awaiting approval" : !row ? "Free plan" : `${layer?.name}: waiting for payment`;
  return (
    <div className={`${embedded ? "border-b pb-4" : "mt-4 rounded-lg border bg-card p-4"} flex flex-col sm:flex-row sm:items-center gap-3`} data-testid="family-plan-status">
      <CreditCard className="h-5 w-5 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold">Your plan: {label}</p>
        <p className="text-sm text-muted-foreground">
          {paid
            ? `${layer?.priceTtd} / month · Started ${fmtDate(row?.paid_at)} · Renews ${fmtDate(nextRenewal(row?.paid_at))}`
            : row
              ? "Access opens once your bank transfer is confirmed. Setup tools stay open meanwhile."
              : "Steps 1 and 2 are free. Choose a support layer below when you are ready to see caregiver contact details."}
        </p>
        {!paid && trial.state === "active" && <p className="text-sm">Contact-only trial ends {new Date(trial.data?.expires_at ?? "").toLocaleString()}. Private-record and document access is unchanged.</p>}
      </div>
      <Button variant="link" className="h-auto whitespace-normal shrink-0" asChild><a href="#support-layer" onClick={() => window.dispatchEvent(new Event("tavara:open-support"))}>{paid ? "Payment details" : trial.state === "active" ? "Your trial is active" : "Support options or free trial"}</a></Button>
    </div>
  );
}
