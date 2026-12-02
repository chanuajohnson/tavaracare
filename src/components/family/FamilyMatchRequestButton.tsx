import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { HeartHandshake, Loader2 } from "lucide-react";
import { matchRequestLabel } from "@/lib/family/matchRequest";
import { toast } from "sonner";
import { useEffect } from "react";

export function FamilyMatchRequestButton({ caregiverId }: { caregiverId: string }) {
  const { user, userRole } = useAuth();
  const qc = useQueryClient();
  const queryKey = ["family-match-request", user?.id, caregiverId];
  useEffect(() => {
    if (!user || userRole !== "family") return;
    const channel = supabase.channel(`family-match-request-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "caregiver_chat_requests", filter: `family_user_id=eq.${user.id}` }, () => {
        qc.invalidateQueries({ queryKey: ["family-match-request", user.id, caregiverId] });
      }).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user?.id, userRole, caregiverId, qc]);
  const { data: request, isLoading, error } = useQuery({
    queryKey, enabled: Boolean(user && userRole === "family"),
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.from("caregiver_chat_requests").select("id,status")
        .eq("family_user_id", user.id).eq("caregiver_id", caregiverId)
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const send = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("request_caregiver_match", { p_caregiver: caregiverId });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey });
      toast.success("Match request sent. The caregiver can review it and respond from their dashboard.");
    },
    onError: (error: Error) => toast.error(error.message || "Your request could not be sent. Please try again."),
  });
  if (!user || userRole !== "family") return null;
  return <div className="space-y-2 mt-3">
    <Button onClick={() => send.mutate()} disabled={isLoading || send.isPending || Boolean(error) || Boolean(request)} className="w-full sm:w-auto">
      {send.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <HeartHandshake className="h-4 w-4 mr-2" />}
      {matchRequestLabel(request?.status)}
    </Button>
    {error ? <><p role="alert" className="text-sm text-destructive">Your request status could not be loaded.</p><Button variant="outline" size="sm" onClick={() => qc.invalidateQueries({ queryKey })}>Try again</Button></> : <p className="text-xs text-muted-foreground">The caregiver sees your family's name and area and can accept or decline. A request does not add them to your care team or start care or billing.</p>}
  </div>;
}