import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { FAMILY_LAYERS, getLayer, type FamilyLayerRow, type FamilyLayerId } from "@/lib/family/familyLayers";
import { AdminContactTrials } from "./AdminContactTrials";

const table = () => supabase.from("family_layer_access" as any);

export function AdminFamilyLayerTab({ userId }: { userId: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["family-layer", userId];
  const { data: row, isLoading } = useQuery({
    queryKey: key,
    queryFn: async () => {
      const { data, error } = await table().select("*").eq("family_id", userId).maybeSingle();
      if (error) throw error;
      return (data as unknown as FamilyLayerRow) ?? null;
    },
  });
  const [layer, setLayer] = useState<FamilyLayerId>("diy");
  const [ref, setRef] = useState("");
  useEffect(() => { if (row) { setLayer(row.layer); setRef(row.payment_reference ?? ""); } }, [row]);

  const save = useMutation({
    mutationFn: async (status: "requested" | "active") => {
      const payload = {
        family_id: userId, layer, status,
        payment_reference: ref || null,
        paid_at: status === "active" ? new Date().toISOString() : null,
        unlocked_by: status === "active" ? user?.id : null,
      };
      const { error } = await table().upsert(payload, { onConflict: "family_id" });
      if (error) throw error;
    },
    onSuccess: (_d, status) => {
      toast.success(status === "active" ? "Payment received. Access unlocked." : "Access locked again.");
      qc.invalidateQueries({ queryKey: key });
    },
    onError: (e: any) => toast.error(e.message || "Could not save"),
  });

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading…</p>;
  const current = getLayer(row?.layer);

  return (
    <div className="space-y-4">
      <AdminContactTrials userId={userId} kind="family" />
      <div className="rounded-md border p-3 text-sm">
        {row ? (
          <>Family chose <b>{current?.name}</b> ({current?.priceTtd}).{" "}
            {row.status === "active"
              ? <Badge>Unlocked {row.paid_at ? new Date(row.paid_at).toLocaleDateString() : ""}</Badge>
              : <Badge variant="secondary">Waiting for payment</Badge>}</>
        ) : "No layer chosen yet. You can set one below."}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Layer</Label>
          <Select value={layer} onValueChange={(v) => setLayer(v as FamilyLayerId)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {FAMILY_LAYERS.map((l) => <SelectItem key={l.id} value={l.id}>{l.name} · {l.priceTtd}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="layer-ref">Bank transfer reference</Label>
          <Input id="layer-ref" value={ref} onChange={(e) => setRef(e.target.value)} placeholder="e.g. receipt number" />
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <Button disabled={save.isPending} onClick={() => save.mutate("active")}>Mark paid and unlock</Button>
        {row?.status === "active" && <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate("requested")}>Lock again</Button>}
      </div>
    </div>
  );
}
