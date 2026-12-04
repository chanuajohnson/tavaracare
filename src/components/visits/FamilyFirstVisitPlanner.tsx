import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { CalendarHeart, Loader2, MessageCircle, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { SAFETY_CHECKS, VISIT_STATUS_LABEL, VISIT_TYPE_LABEL, allSafetyChecksDone, familyVisitMessage, formatVisitWhen, isOpenVisit, whatsAppLink, type VisitType } from "@/lib/family/firstVisit";
import { updateFirstVisit, useFirstVisits } from "./useFirstVisits";

// Family-led first visit. Tavara arranges visits only for families on Tavara coordinates.
export function FamilyFirstVisitPlanner({ caregiverId, caregiverName, caregiverPhone }: { caregiverId: string; caregiverName?: string | null; caregiverPhone?: string | null }) {
  const { data: visits, refresh } = useFirstVisits();
  const current = (visits ?? []).find(v => v.caregiver_id === caregiverId && v.mine_as === "family");
  const [planning, setPlanning] = useState(false);
  const [type, setType] = useState<VisitType>("trial_visit");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [hours, setHours] = useState("4");
  const [notes, setNotes] = useState("");
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);
  const [outcome, setOutcome] = useState("");
  const ready = allSafetyChecksDone(checks) && date && time && Number(hours) > 0;

  const send = async () => {
    setSaving(true);
    const { error } = await (supabase.rpc as any)("propose_first_visit", { p_caregiver: caregiverId, p_type: type, p_date: date, p_time: time, p_hours: Number(hours), p_notes: notes, p_checklist: checks });
    setSaving(false);
    if (error) { toast.error(error.message || "Your visit plan could not be sent. Please try again."); return; }
    toast.success("Visit plan sent. The caregiver can confirm it from their dashboard.");
    setPlanning(false);
    refresh();
  };
  const change = async (status: string, note?: string) => {
    setSaving(true);
    try { await updateFirstVisit(current!.id, status, note); toast.success(status === "completed" ? "Visit marked as done." : "Visit cancelled."); refresh(); }
    catch (e: any) { toast.error(e.message || "That change could not be saved."); }
    finally { setSaving(false); }
  };

  const wa = current ? whatsAppLink(caregiverPhone, familyVisitMessage(current, caregiverName)) : null;

  return <section className="rounded-lg border bg-muted/30 p-4 space-y-3 min-w-0">
    <div className="flex items-center gap-2 font-medium"><CalendarHeart className="h-4 w-4 text-primary" /><h4>Plan your first visit</h4></div>
    {current && !planning ? <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={current.status === "confirmed" ? "default" : "secondary"}>{VISIT_STATUS_LABEL[current.status]}</Badge><span className="font-medium">{VISIT_TYPE_LABEL[current.visit_type]}</span><span className="text-muted-foreground">{formatVisitWhen(current.visit_date, current.start_time)} · {current.duration_hours} hours</span></div>
      {current.caregiver_note && <p className="text-sm border-l-2 pl-3"><span className="font-medium">Caregiver's note:</span> {current.caregiver_note}</p>}
      {current.status === "confirmed" && <p className="text-sm text-muted-foreground">On the day, check their ID matches their name before they start. Stay nearby for the first visit, and show them where things are.</p>}
      {current.status === "completed" && <p className="text-sm text-muted-foreground">{current.outcome ? `Your note: ${current.outcome}` : "Visit done."} If you'd like to continue, add them to your care team. Billing for your plan starts once a care team member is active.</p>}
      <div className="flex flex-wrap gap-2">
        {wa && isOpenVisit(current.status) && <Button asChild size="sm" variant="outline"><a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-1" />Message on WhatsApp</a></Button>}
        {current.status === "new_time_requested" || !isOpenVisit(current.status) ? <Button size="sm" onClick={() => setPlanning(true)}>Plan a new time</Button> : null}
        {isOpenVisit(current.status) && <Button size="sm" variant="ghost" disabled={saving} onClick={() => change("cancelled")}>Cancel visit</Button>}
      </div>
      {current.status === "confirmed" && <div className="space-y-2 border-t pt-3">
        <Label htmlFor="visit-outcome" className="text-sm">After the visit: how did it go? (optional)</Label>
        <Input id="visit-outcome" value={outcome} maxLength={300} onChange={e => setOutcome(e.target.value)} placeholder="For example: went well, we'd like to continue" />
        <Button size="sm" variant="outline" disabled={saving} onClick={() => change("completed", outcome)}>Mark visit as done</Button>
      </div>}
    </div> : !planning ? <div className="space-y-2">
      <p className="text-sm text-muted-foreground">You're inviting someone into your home, so take your time. Start with a short <strong>trial visit</strong> (a few hours while you're there), or go straight to a <strong>first care day</strong> if you're confident after checking references.</p>
      <p className="text-xs text-muted-foreground">Prefer Tavara to do the checks and arrange the visit for you? Choose "Tavara coordinates for you" under Your Tavara support.</p>
      <Button size="sm" onClick={() => setPlanning(true)}>Plan a visit</Button>
    </div> : <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">{(["trial_visit", "first_care_day"] as VisitType[]).map(t => <Button key={t} type="button" size="sm" variant={type === t ? "default" : "outline"} onClick={() => setType(t)}>{VISIT_TYPE_LABEL[t]}</Button>)}</div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1"><Label htmlFor="visit-date">Date</Label><Input id="visit-date" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
        <div className="space-y-1"><Label htmlFor="visit-time">Start time</Label><Input id="visit-time" type="time" value={time} onChange={e => setTime(e.target.value)} /></div>
        <div className="space-y-1"><Label htmlFor="visit-hours">Hours</Label><Input id="visit-hours" type="number" min={1} max={24} value={hours} onChange={e => setHours(e.target.value)} /></div>
      </div>
      <div className="space-y-1"><Label htmlFor="visit-notes">Notes for the caregiver (optional)</Label><Textarea id="visit-notes" rows={2} maxLength={1000} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Area or landmark, parking, what you'd like them to help with" /></div>
      <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3">
        <p className="flex items-center gap-2 text-sm font-medium text-amber-900"><ShieldAlert className="h-4 w-4" />Before you invite them in</p>
        {SAFETY_CHECKS.map(c => <div key={c.id} className="flex items-start gap-2"><Checkbox id={`check-${c.id}`} checked={!!checks[c.id]} onCheckedChange={v => setChecks(p => ({ ...p, [c.id]: v === true }))} className="mt-0.5" /><Label htmlFor={`check-${c.id}`} className="text-sm font-normal leading-snug">{c.label}</Label></div>)}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button disabled={!ready || saving} onClick={send}>{saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Send visit plan</Button>
        <Button variant="ghost" onClick={() => setPlanning(false)}>Back</Button>
      </div>
      {!ready && <p className="text-xs text-muted-foreground">Tick every check and choose a date to send.</p>}
    </div>}
  </section>;
}
