import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { FileText, Phone, ShieldCheck } from "lucide-react";

interface VettingDoc { document_type: string; file_name: string; file_path: string; created_at: string }
interface Vetting { access: "locked" | "family_paid" | "open_profile" | "admin"; phone?: string | null; documents?: VettingDoc[] }

const TYPE_LABEL: Record<string, string> = {
  identification: "Identification", certificate: "Certificate", police_certificate: "Police certificate",
};

/**
 * Shows a caregiver's phone and uploaded documents to a signed-in family once access is open:
 * the family has paid support access, or the caregiver has an active Open profile.
 * The server (get_caregiver_vetting_details) decides; nothing is returned when locked.
 */
export const CaregiverVettingDetails = ({ caregiverId }: { caregiverId: string }) => {
  const [data, setData] = useState<Vetting | null>(null);
  const { user } = useAuth();
  // ID, certificates and police certificate open only once this caregiver is on the family's
  // care team (the "check references and documents" stage), not while families are still talking.
  const [onTeam, setOnTeam] = useState(false);
  useEffect(() => {
    if (!user?.id) return;
    supabase.from("care_team_members").select("id", { count: "exact", head: true })
      .eq("family_id", user.id).eq("caregiver_id", caregiverId)
      .then(({ count }) => setOnTeam((count ?? 0) > 0));
  }, [user?.id, caregiverId]);

  useEffect(() => {
    let active = true;
    supabase.rpc("get_caregiver_vetting_details" as never, { p_caregiver: caregiverId } as never)
      .then(({ data }) => { if (active) setData((data as unknown as Vetting) ?? { access: "locked" }); });
    return () => { active = false; };
  }, [caregiverId]);

  if (!data) return null;
  if (data.access === "locked") {
    return (
      <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
        Contact details and verification documents open once your family's support access is paid, or right away if this caregiver has an Open profile.
      </div>
    );
  }

  const openDoc = async (path: string) => {
    const { data: signed } = await supabase.storage.from("professional-documents").createSignedUrl(path, 300);
    if (signed?.signedUrl) window.open(signed.signedUrl, "_blank", "noopener");
  };

  return (
    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 space-y-3">
      <div className="flex items-center gap-2 font-medium text-emerald-900">
        <ShieldCheck className="h-4 w-4" />
        {data.access === "open_profile" ? "Open profile: details available now" : "Your access is open"}
      </div>
      <p className="text-sm text-emerald-900/80">
        You are responsible for verifying these documents and references before care begins.
      </p>
      {data.phone && (
        <a href={`tel:${data.phone}`} className="flex items-center gap-2 text-sm font-medium">
          <Phone className="h-4 w-4" /> {data.phone}
        </a>
      )}
      {!onTeam && data.access !== "admin" ? (
        <p className="text-sm text-emerald-900/80">ID, certificates and police certificate open when you add this caregiver to your care team, at the "Check references and documents" step.</p>
      ) : <div className="space-y-2">
        {(data.documents ?? []).length === 0 && <p className="text-sm">No documents uploaded yet.</p>}
        {(data.documents ?? []).map((d) => (
          <div key={d.file_path} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="flex items-center gap-2"><FileText className="h-4 w-4" />{TYPE_LABEL[d.document_type] ?? d.document_type}</span>
            <Button size="sm" variant="outline" onClick={() => openDoc(d.file_path)}>View</Button>
          </div>
        ))}
      </div>}
    </div>
  );
};
