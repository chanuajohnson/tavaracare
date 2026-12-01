import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FileText, ShieldCheck, Loader2 } from "lucide-react";
import FamilySubmissionReview from "@/components/admin/onboarding/FamilySubmissionReview";
import { CaregiverReviewDialog } from "./CaregiverReviewDialog";

/** Read-only access to saved family submissions and the family's own care-team reviews.
 * Expanding a review never changes completed onboarding checks or starts billing.
 */
export function FamilyOnboardingReviews({ familyId }: { familyId: string }) {
  const navigate = useNavigate();
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [selectedCaregiver, setSelectedCaregiver] = useState<string | null>(null);
  const [members, setMembers] = useState<{ caregiverId: string; name: string; status: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    supabase.from("care_team_members")
      .select("caregiver_id, status, display_name, caregiver:profiles!care_team_members_caregiver_id_fkey(full_name)")
      .eq("family_id", familyId).in("status", ["active", "invited"])
      .then(({ data, error: failure }) => {
        if (!active) return;
        setError(Boolean(failure));
        const unique = new Map<string, { caregiverId: string; name: string; status: string }>();
        for (const member of data ?? []) {
          if (!member.caregiver_id) continue;
          unique.set(member.caregiver_id, { caregiverId: member.caregiver_id, name: member.caregiver?.full_name || member.display_name || "Care team member", status: member.status });
        }
        setMembers([...unique.values()]);
        setLoading(false);
      });
    return () => { active = false; };
  }, [familyId, refresh]);

  return <div className="mt-4 border-t pt-4 space-y-4">
    <h4 className="text-sm font-semibold">Your saved submissions</h4>
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" onClick={() => setSummaryOpen(true)}><FileText className="h-4 w-4 mr-2" />View saved answers</Button>
      <Button variant="outline" size="sm" onClick={() => navigate("/registration/family?edit=true")}>Edit registration</Button>
      <Button variant="outline" size="sm" onClick={() => navigate("/family/care-assessment?mode=edit")}>Edit care assessment</Button>
      <Button variant="outline" size="sm" onClick={() => navigate("/family/story?edit=true")}>View loved one's story</Button>
    </div>
    <h4 className="text-sm font-semibold flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Caregiver submissions</h4>
    <p className="text-sm text-muted-foreground">Review your care team's screening answers, references and uploaded documents here. Identification is available for active care or after confirming readiness for that caregiver.</p>
    {loading ? <p role="status" className="text-sm flex gap-2 items-center"><Loader2 className="h-4 w-4 animate-spin" />Loading care team</p> : error ? <div role="alert" className="space-y-2"><p className="text-sm text-destructive">We could not load your care team.</p><Button variant="outline" size="sm" onClick={() => setRefresh(v => v + 1)}>Try again</Button></div> : members.length ? <div className="divide-y">{members.map(member => <div key={member.caregiverId} className="flex flex-wrap gap-3 justify-between items-center py-3">
      <div className="min-w-0"><p className="text-sm font-medium break-words">{member.name}</p><p className="text-xs text-muted-foreground">{member.status === "active" ? "Active care" : "Invited"}</p></div>
      <Button variant="outline" size="sm" onClick={() => setSelectedCaregiver(member.caregiverId)}>Review documents and answers</Button>
    </div>)}</div> : <p className="text-sm text-muted-foreground">No active or invited caregivers are on your care team yet.</p>}
    <Button variant="outline" size="sm" onClick={() => navigate("/urgent-caregivers")}>Review other available caregivers</Button>
    <Dialog open={summaryOpen} onOpenChange={setSummaryOpen}><DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Your saved submissions</DialogTitle><DialogDescription>Registration, care assessment and your loved one's story</DialogDescription></DialogHeader>{summaryOpen && <FamilySubmissionReview familyId={familyId} />}</DialogContent></Dialog>
    {selectedCaregiver && <CaregiverReviewDialog caregiverId={selectedCaregiver} open onOpenChange={open => { if (!open) setSelectedCaregiver(null); }} />}
  </div>;
}