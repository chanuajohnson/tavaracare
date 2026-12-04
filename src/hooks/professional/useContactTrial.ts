import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { contactTrialState, type ContactTrialRow } from "@/lib/professional/contactTrial";
import { toast } from "sonner";

export function useContactTrial(userId?: string, kind: "professional" | "family" = "professional") {
  const qc = useQueryClient();
  const [now, setNow] = useState(Date.now());
  const query = useQuery({
    queryKey: ["contact-trial", userId, kind], enabled: !!userId,
    queryFn: async () => {
      if (!userId) return null;
      const result = kind === "family"
        ? await supabase.from("family_contact_trials").select("*").eq("family_id", userId).maybeSingle()
        : await supabase.from("caregiver_contact_trials").select("*").eq("professional_id", userId).maybeSingle();
      const { data, error } = result;
      if (error) throw error;
      return data as ContactTrialRow | null;
    },
    refetchInterval: 30_000,
  });
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const request = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc(kind === "family" ? "request_my_family_contact_trial" : "request_my_contact_trial");
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Trial request saved. Contact access starts only after Tavara approves it.");
      qc.invalidateQueries({ queryKey: ["contact-trial"] });
      qc.invalidateQueries({ queryKey: ["admin-contact-trials"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not request the trial. Please try again."),
  });
  return { ...query, state: contactTrialState(query.data, now), request };
}