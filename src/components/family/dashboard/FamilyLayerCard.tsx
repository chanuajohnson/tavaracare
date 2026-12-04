import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Lock, ArrowRight, Landmark, Info, AlertTriangle, ChevronDown, HeartHandshake } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { toast } from "sonner";
import { useEnhancedJourneyProgress } from "@/hooks/useEnhancedJourneyProgress";
import { FAMILY_LAYERS, DIY_GUIDE_STEPS, getLayer, activeLayer, billingState, type FamilyLayerRow, type FamilyLayerId } from "@/lib/family/familyLayers";
import { ContactTrialOffer } from "@/components/professional/openProfile/ContactTrialOffer";

const table = () => supabase.from("family_layer_access" as any);

export const familyLayerKey = (id?: string) => ["family-layer", id];

export function FamilyLayerCard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [choosing, setChoosing] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const reveal = () => { if (window.location.hash === "#support-layer") setExpanded(true); };
    const openSupport = () => setExpanded(true);
    reveal();
    window.addEventListener("hashchange", reveal);
    window.addEventListener("tavara:open-support", openSupport);
    return () => { window.removeEventListener("hashchange", reveal); window.removeEventListener("tavara:open-support", openSupport); };
  }, []);

  const { data: row, isLoading, isError } = useQuery({
    queryKey: familyLayerKey(user?.id),
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await table().select("*").eq("family_id", user.id).maybeSingle();
      if (error) throw error;
      return (data as unknown as FamilyLayerRow) ?? null;
    },
  });

  // Care is "running" once the family has an active caregiver on their care team.
  const { data: careIsRunning = false } = useQuery({
    queryKey: ["family-care-running", user?.id],
    enabled: !!user?.id,
    queryFn: async () => {
      if (!user) return false;
      const { count } = await supabase.from("care_team_members").select("id", { count: "exact", head: true })
        .eq("family_id", user.id).eq("status", "active");
      return (count ?? 0) > 0;
    },
  });
  const journey = useEnhancedJourneyProgress();
  const doneIds = new Set<number>((journey?.steps ?? []).filter((st: any) => st.completed).map((st: any) => Number(st.id)));
  const isDone = (ids?: number[]) => !!ids?.some((id) => doneIds.has(id));
  const payRef = useRef<HTMLDivElement>(null);
  const [justChose, setJustChose] = useState(false);

  const choose = useMutation({
    mutationFn: async (layer: FamilyLayerId) => {
      if (!user) throw new Error("Sign in to choose your support.");
      const { error } = row
        ? await table().update({ layer }).eq("family_id", user.id)
        : await table().insert({ family_id: user.id, layer, status: "requested" });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Choice saved. Send your bank transfer and we will unlock it.");
      setChoosing(false);
      setJustChose(true);
      qc.invalidateQueries({ queryKey: familyLayerKey(user?.id) });
    },
    onError: () => toast.error("We could not save your choice. Please try again."),
  });

  useEffect(() => {
    if (justChose && payRef.current) { payRef.current.scrollIntoView({ behavior: "smooth", block: "center" }); setJustChose(false); }
  });

  if (!user || isLoading) return null;
  if (isError) return null;

  const active = activeLayer(row);
  const pending = row && row.status === "requested" ? getLayer(row.layer) : null;
  const showPicker = !active && (!pending || choosing);
  const billing = billingState(row, careIsRunning);

  return (
    <Collapsible open={expanded} onOpenChange={setExpanded}>
    <Card className="mt-4 border-primary/30 overflow-hidden" data-testid="family-layer-card">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="w-full h-auto p-4 sm:p-6 text-left justify-between items-center gap-3 whitespace-normal rounded-none" aria-label="Your Tavara support">
          <div className="flex items-start gap-3 min-w-0">
            <span className="rounded-lg bg-primary/10 p-2 shrink-0"><HeartHandshake className="h-5 w-5 text-primary" /></span>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2"><span className="text-base sm:text-lg font-semibold">Your Tavara support</span>
                {active && <Badge variant="secondary" className="gap-1 whitespace-normal"><CheckCircle2 className="h-3 w-3 shrink-0" />{active.name}</Badge>}
                {pending && !active && <Badge variant="secondary" className="gap-1"><Clock className="h-3 w-3" />Waiting for payment</Badge>}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-normal">{active ? "Your support and steps to arrange care" : pending ? `Payment steps for ${pending.name}` : "Choose your support and review the steps to arrange care"}</p>
            </div>
          </div>
          <ChevronDown className={`h-5 w-5 text-muted-foreground shrink-0 transition-transform motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
      <CardContent className="space-y-4">
        <ContactTrialOffer kind="family" paidActive={!!active} />
        {showPicker && (
          <div className="grid gap-3 md:grid-cols-3">
            {FAMILY_LAYERS.map((l) => (
              <div key={l.id} className={`rounded-lg border p-4 flex flex-col ${row?.layer === l.id ? "border-primary bg-primary/5" : ""}`}>
                <p className="font-semibold">{l.name}</p>
                <p className="text-sm text-primary font-medium">{l.priceTtd} a month <span className="text-muted-foreground">({l.priceUsd})</span></p>
                <p className="text-sm text-muted-foreground mt-1">{l.short}</p>
                <ul className="mt-2 space-y-1 text-sm flex-1">
                  {l.includes.map((i) => <li key={i} className="flex gap-2"><CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />{i}</li>)}
                </ul>
                <Button className="mt-3 w-full" disabled={choose.isPending} onClick={() => choose.mutate(l.id)}>
                  {row?.layer === l.id ? "Keep this choice" : `Choose ${l.name}`}
                </Button>
              </div>
            ))}
          </div>
        )}

        {pending && !active && !choosing && (
          <div ref={payRef} className="rounded-lg border-2 border-amber-400 bg-amber-50 p-4 space-y-2 dark:bg-amber-950/30" data-testid="layer-next-step">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300">Your next step</p>
            <p className="font-medium flex items-center gap-2"><Landmark className="h-4 w-4" /> How to pay</p>
            <ol className="list-decimal pl-5 text-sm space-y-1">
              <li>Each month, send {pending.priceTtd} by bank transfer to First Citizens Bank, Point Lisas. Name: Chanua Johnson. Account: 2991223 (Savings).</li>
              <li>Use your full name as the payment reference.</li>
              <li>Send your receipt to Tavara on WhatsApp. We unlock your access, usually the same day.</li>
            </ol>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Button asChild><a href={`https://wa.me/18687865357?text=${encodeURIComponent(`Hi Tavara, I sent my transfer for ${pending.name}. Here is my receipt.`)}`} target="_blank" rel="noreferrer">Send receipt on WhatsApp</a></Button>
              <Button variant="outline" onClick={() => setChoosing(true)}>Change my choice</Button>
            </div>
          </div>
        )}

        {billing === "setup" && (
          <div className="rounded-lg border bg-sky-50 p-3 text-sm flex gap-2 dark:bg-sky-950/30" data-testid="billing-setup-note">
            <Info className="h-4 w-4 shrink-0 mt-0.5 text-sky-700" />
            <p>Care plans, shifts, medication and the other app tools are open now so you can get familiar and set up your household details early. Billing for your chosen support starts once care is running, meaning a caregiver is active on your care team.</p>
          </div>
        )}
        {billing === "billing_due" && (
          <div className="rounded-lg border-2 border-amber-400 bg-amber-50 p-3 text-sm flex gap-2 dark:bg-amber-950/30" data-testid="billing-due-note">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <p>Care is now running with your care team, so billing for your Tavara support applies from now. {pending ? "Follow the payment steps above." : "Choose a support option above to keep using the app tools."}</p>
          </div>
        )}

        <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm dark:bg-amber-950/30" data-testid="family-vetting-notice">
          <strong>You are responsible for vetting your caregiver.</strong> Check their ID, professional certificates, police certificate and references, read their screening answers, and visit in person before care starts. Tavara does this for you only if you choose the Tavara coordinates layer.
        </div>
        <div>
          <p className="font-medium mb-2">Steps to arrange care</p>
          <ol className="space-y-2">
            {DIY_GUIDE_STEPS.map((s, i) => (
              <li key={s.title} className="rounded-md border p-3 flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="flex-1">
                  <p className="text-sm font-semibold flex items-center gap-1">{isDone(s.journeyIds) && <CheckCircle2 className="h-4 w-4 text-green-600" aria-label="Done" />}{i + 1}. {s.title}{isDone(s.journeyIds) && <span className="text-xs font-medium text-green-700 ml-1">Done</span>}</p>
                  <p className="text-sm text-muted-foreground">{s.what}</p>
                  {(active || s.free || isDone(s.journeyIds)) && <p className="text-sm mt-1">{s.how}</p>}
                </div>
                {s.careTeamLinks && careIsRunning ? (
                  <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                    <Button asChild size="sm" variant="outline"><Link to="/family/care-management">View care team <ArrowRight className="h-3 w-3 ml-1" /></Link></Button>
                    <Button asChild size="sm" variant="outline"><Link to="/urgent-caregivers">View other caregivers <ArrowRight className="h-3 w-3 ml-1" /></Link></Button>
                  </div>
                ) : active || s.free || isDone(s.journeyIds) ? (
                  <Button asChild size="sm" variant="outline" className="shrink-0"><Link to={isDone(s.journeyIds) ? (s.editLink ?? s.link) : s.link}>{isDone(s.journeyIds) ? "Edit" : s.linkLabel} <ArrowRight className="h-3 w-3 ml-1" /></Link></Button>
                ) : (
                  <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0"><Lock className="h-3 w-3" /> Opens after payment</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </CardContent>
      </CollapsibleContent>
    </Card>
    </Collapsible>
  );
}
