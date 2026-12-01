import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/providers/AuthProvider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { normalizeWhatsApp } from "@/lib/phone";

/** Asks signed-in users without a phone number on file to add their WhatsApp number. */
export function MissingWhatsAppBanner() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ["profile-phone", user?.id];
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const { data: phone, isLoading } = useQuery({
    queryKey: key, enabled: !!user?.id,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("phone_number").eq("id", user!.id).maybeSingle();
      return (data?.phone_number as string | null) ?? null;
    },
  });
  if (!user || isLoading || phone) return null;

  const save = async () => {
    const n = normalizeWhatsApp(value);
    if (!n) { toast.error("Please enter a valid WhatsApp number, for example 868 555 1234."); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ phone_number: n, whatsapp_phone: n } as any).eq("id", user.id);
    setSaving(false);
    if (error) { toast.error("We could not save your number. Please try again."); return; }
    toast.success("WhatsApp number saved");
    qc.invalidateQueries({ queryKey: key });
  };

  return (
    <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 space-y-2" data-testid="missing-whatsapp">
      <p className="font-semibold text-amber-900">Add your WhatsApp number</p>
      <p className="text-sm text-amber-900/80">We use WhatsApp for updates about your account and care. Your email stays on file too.</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <Input aria-label="WhatsApp number" placeholder="e.g. 868 555 1234" value={value} onChange={(e) => setValue(e.target.value)} className="sm:max-w-xs bg-white" />
        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save number"}</Button>
      </div>
    </div>
  );
}
