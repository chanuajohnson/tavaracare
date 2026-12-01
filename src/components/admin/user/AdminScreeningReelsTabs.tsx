import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/** Admin-only: every AI screening summary for one caregiver, one card per question set. */
export const AdminScreeningTab: React.FC<{ userId: string }> = ({ userId }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-screening-summaries", userId],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("screening_sessions")
        .select("id, status, ai_summary, ai_recommendation, created_at, updated_at, screening_question_templates(title)")
        .eq("professional_id", userId).order("created_at", { ascending: true });
      if (error) throw error;
      return data as any[];
    },
  });
  if (isLoading) return <p className="text-sm text-muted-foreground">Loading screening…</p>;
  if (error) return <p className="text-sm text-destructive">Could not load screening: {(error as Error).message}</p>;
  if (!data?.length) return <p className="text-sm text-muted-foreground">No screening sessions yet. Start one at Caregiver Screening.</p>;
  return (
    <div className="space-y-3">
      {data.map((s) => (
        <Card key={s.id}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex flex-wrap items-center gap-2">
              {s.screening_question_templates?.title || "Question set"}
              <Badge variant="outline">{s.status}</Badge>
              {s.ai_recommendation && <Badge>{`Recommendation: ${s.ai_recommendation}`}</Badge>}
            </CardTitle>
            <p className="text-xs text-muted-foreground">{new Date(s.updated_at || s.created_at).toLocaleDateString()}</p>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{s.ai_summary || "No AI summary yet. Generate it from Caregiver Screening."}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

/** Admin-only: reels saved in Reel Studio for this caregiver or family (matched by reel code). */
export const AdminReelsTab: React.FC<{ userId: string }> = ({ userId }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-user-reels", userId],
    queryFn: async () => {
      const { data: p, error: pe } = await (supabase as any).from("profiles").select("reel_ref").eq("id", userId).maybeSingle();
      if (pe) throw pe;
      if (!p?.reel_ref) return { ref: null, reels: [] as any[] };
      const { data, error } = await (supabase as any).from("reel_exports")
        .select("id, preset, is_primary, created_at").eq("request_ref", p.reel_ref).order("created_at", { ascending: false });
      if (error) throw error;
      return { ref: p.reel_ref as string, reels: data as any[] };
    },
  });
  if (isLoading) return <p className="text-sm text-muted-foreground">Loading reels…</p>;
  if (error) return <p className="text-sm text-destructive">Could not load reels: {(error as Error).message}</p>;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">Reel code: <span className="font-mono font-medium">{data?.ref || "not set yet"}</span></p>
        <Button asChild size="sm"><Link to="/admin/reels">Open Reel Studio</Link></Button>
      </div>
      {!data?.reels.length ? <p className="text-sm text-muted-foreground">No reels saved for this person yet.</p> : data.reels.map((r) => (
        <Card key={r.id}><CardContent className="py-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">{r.preset || "Reel"}</span>
          {r.is_primary && <Badge>Main</Badge>}
          <span className="text-muted-foreground">{new Date(r.created_at).toLocaleString()}</span>
        </CardContent></Card>
      ))}
    </div>
  );
};
