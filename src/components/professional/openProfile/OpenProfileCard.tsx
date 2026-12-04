import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { CheckCircle2, MinusCircle, Landmark, Info } from "lucide-react";
import { toast } from "sonner";
import { OPEN_PROFILE_PROS, OPEN_PROFILE_CONS, openProfilePriceLabel, isOpenProfile, type OpenProfileRow } from "@/lib/professional/openProfile";
import { ContactTrialOffer } from "./ContactTrialOffer";

const table = () => supabase.from("caregiver_open_profile" as any);

export function OpenProfileCard({ id = "open-profile" }: { id?: string }) {
  const { user } = useAuth();
  const [consent, setConsent] = useState(false);
  const qc = useQueryClient();
  const key = ["open-profile", user?.id];
  const { data: row } = useQuery({
    queryKey: key, enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await table().select("*").eq("professional_id", user.id).maybeSingle();
      if (error) throw error;
      return (data as unknown as OpenProfileRow) ?? null;
    },
  });
  const request = useMutation({
    mutationFn: async () => {
      if (!user || !consent) throw new Error("Please confirm your sharing choice first.");
      const { error } = await table().upsert({ professional_id: user.id, status: "requested" }, { onConflict: "professional_id" });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Request saved. Follow the payment steps below."); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: any) => toast.error(e.message || "Could not save your request. Please try again."),
  });
  useEffect(() => {
    if (!user || window.location.hash !== `#${id}`) return;
    const frame = window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [user?.id, id]);
  if (!user) return null;
  const active = isOpenProfile(row);
  const pending = row?.status === "requested";

  return (
    <Card className="mt-6" id={id} data-testid="open-profile-card">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-lg">Open profile (optional)</CardTitle>
          {active ? <Badge>On</Badge> : pending ? <Badge variant="secondary">Waiting for payment</Badge> : <Badge variant="outline">Off</Badge>}
        </div>
        <CardDescription>Choose to release your references and certificates for family review. {openProfilePriceLabel()}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="rounded-lg border bg-muted p-3 flex gap-2" data-testid="caregiver-honesty-notice">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
          <p><strong>Document verification.</strong> Submit accurate, current and verifiable documents. Paid families can review your submitted screening answers and contact you, but early access to references, certificates and police certificates requires your active Open profile. Your active care team retains verification access. Identification stays private until a family confirms readiness to engage you or care is active.</p>
        </div>
        <div className="rounded-lg border bg-accent p-3 flex gap-2">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
          <p>Families with paid access are ready to review potential care arrangements. Releasing your information removes an extra wait while they check your qualifications and references. Open profile also makes your contact details available to signed-in families before they pay. It does not guarantee more enquiries, a faster match or a care arrangement.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div><p className="font-medium mb-1">Why it can help</p>
            <ul className="space-y-1">{OPEN_PROFILE_PROS.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />{p}</li>)}</ul></div>
          <div><p className="font-medium mb-1">Things to weigh up</p>
            <ul className="space-y-1">{OPEN_PROFILE_CONS.map((p) => <li key={p} className="flex gap-2"><MinusCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />{p}</li>)}</ul></div>
        </div>
        <p className="text-muted-foreground">You don't need this to be seen or chosen. Your profile stays visible to families either way.</p>
        <ContactTrialOffer paidActive={active} />
        {active && <p className="font-medium text-primary">Open profile is on. Your references, certificates and police certificates are released to families with review access.</p>}
        {(!row || row.status === "ended") && <><label className="flex items-start gap-3"><Checkbox checked={consent} onCheckedChange={checked => setConsent(checked === true)} className="mt-1" /><span>I choose Open profile and authorise family review of my references, certificates and police certificates after payment confirmation. I have permission to share my references' contact details.</span></label><Button onClick={() => request.mutate()} disabled={request.isPending || !consent}>{request.isPending ? "Saving request" : "Request monthly Open profile"}</Button></>}
        {pending && (
          <div className="rounded-lg border-2 border-primary bg-accent p-4 space-y-2" data-testid="open-profile-next-step">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Your next step</p>
            <p className="font-medium flex items-center gap-2"><Landmark className="h-4 w-4" /> How to pay</p>
            <ol className="list-decimal pl-5 space-y-1">
              <li>Each month, send {openProfilePriceLabel().replace(" a month","")} by bank transfer to First Citizens Bank, Point Lisas. Name: Chanua Johnson. Account: 2991223 (Savings).</li>
              <li>Use your full name as the payment reference.</li>
              <li>Send your receipt to Tavara on WhatsApp. We turn Open profile on, usually the same day.</li>
            </ol>
            <Button asChild><a href={`https://wa.me/18687865357?text=${encodeURIComponent("Hi Tavara, I would like Open profile. Here is my transfer receipt.")}`} target="_blank" rel="noreferrer">Send receipt on WhatsApp</a></Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
