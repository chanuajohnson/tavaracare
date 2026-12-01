import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MinusCircle, Landmark, Info } from "lucide-react";
import { toast } from "sonner";
import { OPEN_PROFILE_PROS, OPEN_PROFILE_CONS, openProfilePriceLabel, isOpenProfile, type OpenProfileRow } from "@/lib/professional/openProfile";

const table = () => supabase.from("caregiver_open_profile" as any);

export function OpenProfileCard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["open-profile", user?.id];
  const { data: row } = useQuery({
    queryKey: key, enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await table().select("*").eq("professional_id", user!.id).maybeSingle();
      if (error) throw error;
      return (data as unknown as OpenProfileRow) ?? null;
    },
  });
  const request = useMutation({
    mutationFn: async () => {
      const { error } = await table().upsert({ professional_id: user!.id, status: "requested" }, { onConflict: "professional_id" });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Request saved. Follow the payment steps below."); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: any) => toast.error(e.message || "Could not save your request. Please try again."),
  });
  if (!user) return null;
  const active = isOpenProfile(row);
  const pending = row?.status === "requested";

  return (
    <Card className="mt-6" id="open-profile" data-testid="open-profile-card">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-lg">Open profile (optional)</CardTitle>
          {active ? <Badge>On</Badge> : pending ? <Badge variant="secondary">Waiting for payment</Badge> : <Badge variant="outline">Off</Badge>}
        </div>
        <CardDescription>Let families see your contact details sooner. {openProfilePriceLabel()}.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 flex gap-2 dark:bg-amber-950/30" data-testid="caregiver-honesty-notice">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
          <p><strong>Document verification.</strong> All documents you submit must be accurate, current and verifiable. Families vet caregivers themselves using your ID, certificates, police certificate, references and screening answers. Without Open profile, a family sees these once they pay to contact caregivers. With an active Open profile, signed-in families see them right away.</p>
        </div>
        <div className="rounded-lg border bg-sky-50 p-3 flex gap-2 dark:bg-sky-950/30">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-700" />
          <p>How it works today: families browse your profile anonymously. They see your experience, area and screening answers, but not your name or number. Your contact details and documents open to a family once that family pays to contact caregivers. With Open profile on, families see them right away, before they pay.</p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div><p className="font-medium mb-1">Why it can help</p>
            <ul className="space-y-1">{OPEN_PROFILE_PROS.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />{p}</li>)}</ul></div>
          <div><p className="font-medium mb-1">Things to weigh up</p>
            <ul className="space-y-1">{OPEN_PROFILE_CONS.map((p) => <li key={p} className="flex gap-2"><MinusCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />{p}</li>)}</ul></div>
        </div>
        <p className="text-muted-foreground">You don't need this to be seen or chosen. Your profile stays visible to families either way.</p>
        {active && <p className="font-medium text-primary">Open profile is on. Families can see your contact details now.</p>}
        {!row && <Button onClick={() => request.mutate()} disabled={request.isPending}>Turn on Open profile</Button>}
        {row?.status === "ended" && <Button onClick={() => request.mutate()} disabled={request.isPending}>Turn Open profile back on</Button>}
        {pending && (
          <div className="rounded-lg border-2 border-amber-400 bg-amber-50 p-4 space-y-2 dark:bg-amber-950/30" data-testid="open-profile-next-step">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">Your next step</p>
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
