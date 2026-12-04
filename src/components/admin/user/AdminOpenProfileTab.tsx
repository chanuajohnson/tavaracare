import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { OpenProfileRow, OpenProfileStatus } from "@/lib/professional/openProfile";
import { AdminContactTrials } from "./AdminContactTrials";

const table = () => supabase.from("caregiver_open_profile" as any);

export function AdminOpenProfileTab({ userId }: { userId: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["open-profile", userId];
  const { data: row, isLoading } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await table().select("*").eq("professional_id", userId).maybeSingle();
      if (error) throw error;
      return (data as unknown as OpenProfileRow) ?? null;
    },
  });
  const [ref, setRef] = useState("");
  useEffect(() => { setRef(row?.payment_reference ?? ""); }, [row]);
  const save = useMutation({
    mutationFn: async (status: OpenProfileStatus) => {
      const { error } = await table().upsert({
        professional_id: userId, status, payment_reference: ref || null,
        paid_at: status === "active" ? new Date().toISOString() : null,
        unlocked_by: status === "active" ? user?.id : null,
      }, { onConflict: "professional_id" });
      if (error) throw error;
    },
    onSuccess: (_d, s) => { toast.success(s === "active" ? "Payment received. Open profile is on." : "Open profile turned off."); qc.invalidateQueries({ queryKey: key }); },
    onError: (e: any) => toast.error(e.message || "Could not save"),
  });
  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  return (
    <div className="space-y-4">
      <AdminContactTrials userId={userId} />
      <div className="rounded-md border p-3 text-sm">
        {!row ? "This caregiver has not asked for Open profile." :
          row.status === "active" ? <Badge>On since {row.paid_at ? new Date(row.paid_at).toLocaleDateString() : ""}</Badge> :
          row.status === "requested" ? <Badge variant="secondary">Requested, waiting for payment</Badge> : <Badge variant="outline">Ended</Badge>}
        <p className="mt-2 text-muted-foreground">When on, families see this caregiver's contact details before paying for a support layer.</p>
      </div>
      <div className="space-y-1">
        <Label htmlFor="op-ref">Bank transfer reference</Label>
        <Input id="op-ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. receipt number" />
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <Button disabled={save.isPending} onClick={() => save.mutate("active")}>Mark paid and turn on</Button>
        {row?.status === "active" && <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate("ended")}>Turn off</Button>}
      </div>
    </div>
  );
}
