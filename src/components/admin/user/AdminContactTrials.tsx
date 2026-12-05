import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { contactTrialState } from "@/lib/professional/contactTrial";
import { normalizeWhatsApp } from "@/lib/matching/matchChat";
import { MessageCircle } from "lucide-react";

const trialEnd = (d: string) => new Date(d).toLocaleDateString("en-US", { timeZone: "America/Port_of_Spain", month: "short", day: "numeric" });
/** Casual WhatsApp nudge for someone whose contact trial is running. */
function trialNudge(kind: "professional" | "family", name: string | undefined, expires: string) {
  const first = (name ?? "").trim().split(" ")[0] || "there";
  return kind === "professional"
    ? `Hi ${first} 💙 Quick note from Tavara. Your free seven-day trial is on until ${trialEnd(expires)}. Open your dashboard, check Family Matches and tap Chat with Family to message a family directly on WhatsApp: https://tavara.care/dashboard/professional`
    : `Hi ${first} 💙 Quick note from Tavara. Your free seven-day trial is on until ${trialEnd(expires)}. Open your dashboard, look at your caregiver matches and tap Chat to message a caregiver directly on WhatsApp: https://tavara.care/dashboard/family`;
}

export function AdminContactTrials({ userId, kind = "professional" }: { userId?: string; kind?: "professional" | "family" }) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-contact-trials", userId, kind], refetchInterval: 30_000,
    queryFn: async () => {
      if (kind === "family") {
        let q = supabase.from("family_contact_trials").select("*,profiles(full_name,phone_number)").order("requested_at");
        q = userId ? q.eq("family_id", userId) : q.or(`status.eq.requested,and(status.eq.active,expires_at.gt.${new Date().toISOString()})`);
        const { data, error } = await q;
        if (error) throw error;
        return data?.map(row => ({ ...row, subjectId: row.family_id }));
      }
      let q = supabase.from("caregiver_contact_trials").select("*,profiles(full_name,phone_number)").order("requested_at");
      q = userId ? q.eq("professional_id", userId) : q.or(`status.eq.requested,and(status.eq.active,expires_at.gt.${new Date().toISOString()})`);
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
    <h3 className="font-semibold">{kind === "family" ? "Family" : "Caregiver"} contact trials{userId ? "" : " (requests and active)"} {query.data?.length ? `(${query.data.length})` : ""}</h3>
    <p className="text-sm text-muted-foreground">Manual approval starts seven days of direct contact only. No paid Open profile, documents or private family records are released.</p>
    {query.isLoading && <p className="text-sm">Checking requests...</p>}
    {query.isError && <><p role="alert">Could not load trial requests.</p><Button variant="outline" onClick={() => query.refetch()}>Try again</Button></>}
    {query.data?.length === 0 && <p className="text-sm text-muted-foreground">{userId ? "No trial request yet. You can start it for them below." : "No pending requests or active trials."}</p>}
    {userId && !query.isLoading && !query.isError && (!query.data?.length || query.data[0]?.status === "requested") && <Button className="h-auto whitespace-normal" disabled={start.isPending || review.isPending} onClick={() => start.mutate()}>{start.isPending ? "Starting trial" : "Start seven-day trial for them now"}</Button>}
    {query.data?.map(row => <div key={row.subjectId} className="border rounded-md p-3 space-y-2 text-sm">
      <p className="font-medium">{row.profiles?.full_name ?? "Caregiver"}</p>
      <Badge variant="secondary">{contactTrialState(row)}</Badge>
      <p>Requested {new Date(row.requested_at).toLocaleString()}</p>
      {row.expires_at && <p>Contact access ends {new Date(row.expires_at).toLocaleString()}</p>}
      {row.status === "active" && row.expires_at && new Date(row.expires_at) > new Date() && (() => {
        const digits = normalizeWhatsApp((row.profiles as any)?.phone_number);
        return digits
          ? <Button asChild variant="outline" className="gap-2"><a href={`https://wa.me/${digits}?text=${encodeURIComponent(trialNudge(kind, row.profiles?.full_name, row.expires_at))}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" />Nudge on WhatsApp</a></Button>
          : <p className="text-muted-foreground">No WhatsApp number saved, so no nudge link.</p>;
      })()}
      {row.status === "requested" && <div className="flex flex-wrap gap-2"><Button className="h-auto whitespace-normal" disabled={review.isPending || start.isPending} onClick={() => review.mutate({ id: row.subjectId, approve: true })}>Approve seven-day trial</Button><Button variant="outline" disabled={review.isPending || start.isPending} onClick={() => review.mutate({ id: row.subjectId, approve: false })}>Decline trial</Button></div>}
    </div>)}
  </section>;
}