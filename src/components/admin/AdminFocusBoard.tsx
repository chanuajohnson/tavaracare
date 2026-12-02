import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Copy, Mail, Target } from "lucide-react";
import { toast } from "sonner";
import { STAGES, stageOf, mailtoFor, firstName, type FocusPerson, type StageId } from "@/lib/admin/focusBoard";

/** Daily view of where every family and caregiver is, sorted by what is closest to a paid plan. */
export function AdminFocusBoard() {
  const [people, setPeople] = useState<FocusPerson[] | null>(null);
  const [open, setOpen] = useState<StageId | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: profs }, { data: layers }, { data: team }, { data: docs }, { data: refs }, { data: scr }, { data: op }] = await Promise.all([
        supabase.rpc("admin_get_all_profiles_secure"),
        supabase.from("family_layer_access").select("family_id,status"),
        supabase.from("care_team_members").select("family_id,caregiver_id,status").eq("status", "active"),
        supabase.from("professional_documents").select("user_id"),
        supabase.from("professional_references").select("professional_id"),
        supabase.from("screening_sessions").select("professional_id,status").in("status", ["completed", "reviewed"]),
        supabase.from("caregiver_open_profile").select("professional_id,status"),
      ]);
      const count = (rows: any[] | null, key: string) => { const m = new Map<string, number>(); (rows ?? []).forEach((r) => m.set(r[key], (m.get(r[key]) ?? 0) + 1)); return m; };
      const docN = count(docs, "user_id"), refN = count(refs, "professional_id"), scrN = count(scr, "professional_id");
      const famTeam = count(team, "family_id"), cgTeam = count(team, "caregiver_id");
      const layer = new Map<string, any>(); (layers ?? []).forEach((l: any) => { if (layer.get(l.family_id) !== "active") layer.set(l.family_id, l.status); });
      const opm = new Map<string, any>((op ?? []).map((o: any) => [o.professional_id, o.status]));
      setPeople(((profs ?? []) as any[])
        .filter((p) => (p.role === "family" || p.role === "professional") && !/\btest\b/i.test(p.full_name ?? ""))
        .map((p) => ({
          id: p.id, role: p.role, full_name: p.full_name, email: p.email, phone: p.phone_number, address: p.address,
          care_types: p.care_types, created_at: p.created_at,
          layerStatus: layer.get(p.id) ?? null, activeTeam: p.role === "family" ? famTeam.get(p.id) ?? 0 : cgTeam.get(p.id) ?? 0,
          docs: docN.get(p.id) ?? 0, references: refN.get(p.id) ?? 0, screeningDone: (scrN.get(p.id) ?? 0) > 0, openProfile: opm.get(p.id) ?? null,
        })));
    })();
  }, []);

  const groups = useMemo(() => {
    const g = new Map<StageId, FocusPerson[]>();
    (people ?? []).forEach((p) => { const s = stageOf(p); g.set(s, [...(g.get(s) ?? []), p]); });
    return [...g.entries()].sort((a, b) => STAGES[a[0]].priority - STAGES[b[0]].priority);
  }, [people]);

  const copyEmail = async (p: FocusPerson) => {
    const s = STAGES[stageOf(p)];
    await navigator.clipboard.writeText(`To: ${p.email ?? ""}\nSubject: ${s.subject}\n\n${s.body(firstName(p.full_name))}`);
    toast.success("Email copied. Paste it into Gmail.");
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" /> Today's focus</CardTitle>
        <CardDescription>Where every family and caregiver is, with the stages closest to a paid plan first. Email opens a ready-made nudge in your mail app.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {!people && <p className="text-sm text-muted-foreground">Loading…</p>}
        {groups.map(([id, list]) => {
          const s = STAGES[id];
          return (
            <Collapsible key={id} open={open === id} onOpenChange={(o) => setOpen(o ? id : null)} className="rounded-md border">
              <CollapsibleTrigger className="w-full flex items-center justify-between gap-3 p-3 text-left">
                <div className="min-w-0">
                  <p className="font-medium text-sm">{s.label}</p>
                  <p className="text-xs text-muted-foreground">{s.focus}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={s.priority <= 2 ? "default" : "secondary"}>{list.length}</Badge>
                  <ChevronDown className="h-4 w-4" />
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent className="border-t divide-y">
                {list.map((p) => {
                  const mail = mailtoFor(p);
                  return (
                    <div key={p.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3">
                      <div className="min-w-0 text-sm">
                        <p className="font-medium truncate">{p.full_name || "No name"}</p>
                        <p className="text-xs text-muted-foreground break-all">{p.email ?? "No email"} · {p.phone ? `WhatsApp ${p.phone}` : "No WhatsApp number"}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        {mail && <Button size="sm" variant="outline" asChild><a href={mail}><Mail className="h-4 w-4 mr-1" /> Email nudge</a></Button>}
                        {p.email && <Button size="sm" variant="ghost" onClick={() => copyEmail(p)}><Copy className="h-4 w-4 mr-1" /> Copy</Button>}
                      </div>
                    </div>
                  );
                })}
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </CardContent>
    </Card>
  );
}
