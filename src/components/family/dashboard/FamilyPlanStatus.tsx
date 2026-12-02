import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { getLayer, type FamilyLayerRow } from "@/lib/family/familyLayers";
import { fmtDate, nextRenewal } from "@/lib/billing/planPeriod";
import { familyLayerKey } from "./FamilyLayerCard";
import { CreditCard } from "lucide-react";

/** Top-of-dashboard summary: free or paid, which layer, start and renewal dates. */
export function FamilyPlanStatus({ embedded = false }: { embedded?: boolean }) {
  const { user } = useAuth();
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
  const label = !row ? "Free plan" : paid ? `Paid: ${layer?.name}` : `${layer?.name}: waiting for payment`;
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
      </div>
      <a href="#support-layer" onClick={() => window.dispatchEvent(new Event("tavara:open-support"))} className="text-sm font-medium text-primary underline shrink-0">Payment details</a>
    </div>
  );
}
