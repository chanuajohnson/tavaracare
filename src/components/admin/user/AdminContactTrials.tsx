import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { contactTrialState } from "@/lib/professional/contactTrial";

export function AdminContactTrials({ userId }: { userId?: string }) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-contact-trials", userId], refetchInterval: 30_000,
    queryFn: async () => {
      let q = supabase.from("caregiver_contact_trials").select("*,profiles(full_name)").order("requested_at");
      q = userId ? q.eq("professional_id", userId) : q.eq("status", "requested");
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });
  const review = useMutation({
    mutationFn: async ({ id, approve }: { id: string; approve: boolean }) => {
      const { error } = await supabase.rpc("review_contact_trial", { _professional_id: id, _approve: approve });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Trial decision saved.");
      qc.invalidateQueries({ queryKey: ["admin-contact-trials"] });
      qc.invalidateQueries({ queryKey: ["contact-trial"] });
    },
    onError: (error: Error) => toast.error(error.message || "Could not save the trial decision."),
  });
  return <section aria-label="Contact trial requests" className="space-y-3 border-b pb-4">
    <h3 className="font-semibold">Contact trial requests {query.data?.length ? `(${query.data.length})` : ""}</h3>
    <p className="text-sm text-muted-foreground">Manual approval starts seven days of direct contact only. No paid Open profile, documents or private family records are released.</p>
    {query.isLoading && <p className="text-sm">Checking requests...</p>}
    {query.isError && <><p role="alert">Could not load trial requests.</p><Button variant="outline" onClick={() => query.refetch()}>Try again</Button></>}
    {query.data?.length === 0 && <p className="text-sm text-muted-foreground">{userId ? "No trial request from this caregiver." : "No pending trial requests."}</p>}
    {query.data?.map(row => <div key={row.professional_id} className="border rounded-md p-3 space-y-2 text-sm">
      <p className="font-medium">{row.profiles?.full_name ?? "Caregiver"}</p>
      <Badge variant="secondary">{contactTrialState(row)}</Badge>
      <p>Requested {new Date(row.requested_at).toLocaleString()}</p>
      {row.expires_at && <p>Contact access ends {new Date(row.expires_at).toLocaleString()}</p>}
      {row.status === "requested" && <div className="flex flex-wrap gap-2"><Button className="h-auto whitespace-normal" disabled={review.isPending} onClick={() => review.mutate({ id: row.professional_id, approve: true })}>Approve seven-day trial</Button><Button variant="outline" disabled={review.isPending} onClick={() => review.mutate({ id: row.professional_id, approve: false })}>Decline trial</Button></div>}
    </div>)}
  </section>;
}