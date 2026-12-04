import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CalendarHeart, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { VISIT_STATUS_LABEL, VISIT_TYPE_LABEL, formatVisitWhen, isOpenVisit, whatsAppLink } from "@/lib/family/firstVisit";
import { updateFirstVisit, useFirstVisits } from "./useFirstVisits";

// Caregiver side of a family-led first visit: confirm or ask for another time.
export function CaregiverFirstVisits() {
  const { data, refresh } = useFirstVisits();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const visits = (data ?? []).filter(v => v.mine_as === "caregiver" && v.status !== "cancelled");
  if (!visits.length) return null;
  const respond = async (id: string, status: string) => {
    setBusy(id);
    try { await updateFirstVisit(id, status, notes[id]); toast.success(status === "confirmed" ? "Visit confirmed. The family can see it now." : "Sent. The family will see your note and can pick a new time."); refresh(); }
    catch (e: any) { toast.error(e.message || "Your reply could not be saved."); }
    finally { setBusy(null); }
  };
  return <Card className="border-l-4 border-l-primary">
    <CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-lg"><CalendarHeart className="h-5 w-5 text-primary" />First visits with families</CardTitle>
      <CardDescription>Families plan these with you directly. Bring your ID, arrive on time, and agree hours and pay with the family in writing before you start.</CardDescription></CardHeader>
    <CardContent className="space-y-4">
      {visits.map(v => {
        const wa = whatsAppLink(v.other_phone, `Hi, this is your caregiver from Tavara.Care about the ${VISIT_TYPE_LABEL[v.visit_type].toLowerCase()} on ${formatVisitWhen(v.visit_date, v.start_time)}.`);
        return <div key={v.id} className="border-t pt-3 first:border-t-0 first:pt-0 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-sm"><Badge variant={v.status === "confirmed" ? "default" : "secondary"}>{v.status === "proposed" ? "Needs your reply" : VISIT_STATUS_LABEL[v.status]}</Badge><span className="font-medium">{VISIT_TYPE_LABEL[v.visit_type]} with {v.other_name || "a family"}</span></div>
          <p className="text-sm text-muted-foreground">{formatVisitWhen(v.visit_date, v.start_time)} · {v.duration_hours} hours{v.other_area ? ` · ${v.other_area}` : ""}</p>
          {v.family_notes && <p className="text-sm border-l-2 pl-3 break-words">{v.family_notes}</p>}
          {isOpenVisit(v.status) && <>
            <Textarea rows={2} maxLength={1000} placeholder="Optional note, or a time that suits you better" value={notes[v.id] ?? ""} onChange={e => setNotes(p => ({ ...p, [v.id]: e.target.value }))} />
            <div className="flex flex-wrap gap-2">
              {v.status !== "confirmed" && <Button size="sm" disabled={busy === v.id} onClick={() => respond(v.id, "confirmed")}>Confirm visit</Button>}
              <Button size="sm" variant="outline" disabled={busy === v.id} onClick={() => respond(v.id, "new_time_requested")}>Ask for another time</Button>
              {wa && <Button asChild size="sm" variant="ghost"><a href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 mr-1" />WhatsApp family</a></Button>}
            </div>
          </>}
          {v.status === "completed" && v.outcome && <p className="text-sm text-muted-foreground">Family's note: {v.outcome}</p>}
        </div>;
      })}
    </CardContent>
  </Card>;
}
