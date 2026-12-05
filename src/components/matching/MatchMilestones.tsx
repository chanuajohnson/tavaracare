import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Flag, CheckCircle2 } from "lucide-react";
import { MATCH_MILESTONES, milestoneLabel } from "@/lib/matching/milestones";

/** Lets a family or caregiver record what happened with one match. Admins see these on User Journey. */
export function MatchMilestones({ otherId }: { otherId: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [pick, setPick] = useState("");
  const q = useQuery({
    queryKey: ["match-milestones", user?.id, otherId], enabled: !!user?.id,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("match_milestones").select("id,milestone,created_at").eq("user_id", user!.id).eq("other_id", otherId).order("created_at");
      if (error) throw error;
      return data as { id: string; milestone: string; created_at: string }[];
    },
  });
  const save = useMutation({
    mutationFn: async () => {
      const { error } = await (supabase as any).from("match_milestones").insert({ user_id: user!.id, other_id: otherId, milestone: pick, recorded_by: user!.id });
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Thanks, that's saved. It helps us improve your matches."); setPick(""); qc.invalidateQueries({ queryKey: ["match-milestones"] }); },
    onError: () => toast.error("Couldn't save that. Please try again."),
  });
  if (!user) return null;
  return (
    <div className="space-y-2 rounded-md border border-dashed p-2 text-xs">
      <p className="flex items-center gap-1 font-medium"><Flag className="h-3.5 w-3.5" />What happened with this match?</p>
      {q.data?.map(m => <p key={m.id} className="flex items-center gap-1 text-muted-foreground"><CheckCircle2 className="h-3.5 w-3.5 text-primary" />{milestoneLabel(m.milestone)} · {new Date(m.created_at).toLocaleDateString()}</p>)}
      <div className="flex gap-2">
        <Select value={pick} onValueChange={setPick}>
          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Choose one" /></SelectTrigger>
          <SelectContent>{MATCH_MILESTONES.map(m => <SelectItem key={m.key} value={m.key}>{m.label}</SelectItem>)}</SelectContent>
        </Select>
        <Button size="sm" className="h-8" disabled={!pick || save.isPending} onClick={() => save.mutate()}>Save</Button>
      </div>
    </div>
  );
}
