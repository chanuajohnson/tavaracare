import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { contactTrialState } from "@/lib/professional/contactTrial";

export function AdminContactTrials({ userId, kind = "professional" }: { userId?: string; kind?: "professional" | "family" }) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-contact-trials", userId, kind], refetchInterval: 30_000,
    queryFn: async () => {
      if (kind === "family") {
        let q = supabase.from("family_contact_trials").select("*,profiles(full_name)").order("requested_at");
        q = userId ? q.eq("family_id", userId) : q.eq("status", "requested");
        const { data, error } = await q;
        if (error) throw error;
        return data?.map(row => ({ ...row, subjectId: row.family_id }));
      }
      let q = supabase.from("caregiver_contact_trials").select("*,profiles(full_name)").order("requested_at");
      q = userId ? q.eq("professional_id", userId) : q.eq("status", "requested");
      const { data, error } = await q;
      if (error) throw error;
      return data?.map(row => ({ ...row, subjectId: row.professional_id }));
    },
  });
  const review = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = kind === "family" ? await supabase.rpc("review_family_contact_trial", { _family_id: id, _approve: approve }) : await supabase.rpc("review_contact_trial", { _professional_id: id, _approve: approve });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Trial decision saved.");
      qc.invalidateQueries({ queryKey: ["admin-contact-trials"] });
      qc.invalidateQueries({ queryKey: ["contact-trial"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not save the trial decision."),
  });
  const start = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Choose a family or caregiver first.");
      const { error } = await supabase.rpc("admin_start_contact_trial", { _user_id: userId, _kind: kind });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Seven-day contact trial started. No payment or private-record access changed.");
      qc.invalidateQueries({ queryKey: ["admin-contact-trials"] });
      qc.invalidateQueries({ queryKey: ["contact-trial"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not start the trial."),
  });
  return <section aria-label="Contact trial requests" className="space-y-3 border-b pb-4">
    <h3 className="font-semibold">{kind === "family" ? "Family" : "Caregiver"} contact trials {query.data?.length ? `(${query.data.length})` : ""}</h3>
    <p className="text-sm text-muted-foreground">Manual approval starts seven days of direct contact only. No paid Open profile, documents or private family records are released.</p>
    {query.isLoading && <p className="text-sm">Checking requests...</p>}
    {query.isError && <><p role="alert">Could not load trial requests.</p><Button variant="outline" onClick={() => query.refetch()}>Try again</Button></>}
    {query.data?.length === 0 && <p className="text-sm text-muted-foreground">{userId ? "No trial request yet. You can start it for them below." : "No pending trial requests."}</p>}
    {userId && !query.isLoading && !query.isError && (!query.data?.length || query.data[0]?.status === "requested") && <Button className="h-auto whitespace-normal" disabled={start.isPending || review.isPending} onClick={() => start.mutate()}>{start.isPending ? "Starting trial" : "Start seven-day trial for them now"}</Button>}
    {query.data?.map(row => <div key={row.subjectId} className="border rounded-md p-3 space-y-2 text-sm">
      <p className="font-medium">{row.profiles?.full_name ?? "Caregiver"}</p>
      <Badge variant="secondary">{contactTrialState(row)}</Badge>
      <p>Requested {new Date(row.requested_at).toLocaleString()}</p>
      {row.expires_at && <p>Contact access ends {new Date(row.expires_at).toLocaleString()}</p>}
      {row.status === "requested" && <div className="flex flex-wrap gap-2"><Button className="h-auto whitespace-normal" disabled={review.isPending || start.isPending} onClick={() => review.mutate({ id: row.subjectId, approve: true })}>Approve seven-day trial</Button><Button variant="outline" disabled={review.isPending || start.isPending} onClick={() => review.mutate({ id: row.subjectId, approve: false })}>Decline trial</Button></div>}
    </div>)}
  </section>;
}