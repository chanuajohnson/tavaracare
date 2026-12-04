import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { FileText, Phone, ShieldCheck, Loader2, Mail, Lock } from "lucide-react";
import { FamilyFirstVisitPlanner } from "@/components/visits/FamilyFirstVisitPlanner";
import { canReviewDocument, canReviewMaterials, screeningAnswerText, type CaregiverVetting } from "@/lib/family/caregiverVetting";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const TYPE_LABEL: Record<string, string> = { identification: "Identification", certificate: "Certificate", police_certificate: "Police certificate", background_check: "Police certificate" };
const dateLabel = (value: string) => new Date(value).toLocaleDateString("en-GB");

// Families review submitted material here, never internal evaluations or screening access tokens.
// The RPC and private storage policy, not care-team membership or this UI, control document access.
export const CaregiverVettingDetails = ({ caregiverId }: { caregiverId: string }) => {
  const [data, setData] = useState<CaregiverVetting | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [documentViewer, setDocumentViewer] = useState<{ url: string; name: string } | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    setData(null);
    setError(null);
    if (!user?.id) { setData({ access: "locked" }); return; }
    supabase.rpc("get_caregiver_vetting_details", { p_caregiver: caregiverId })
      .then(({ data: result, error: failure }) => {
        if (!active) return;
        if (failure) setError("We could not load the caregiver's review details. Please try again.");
        else setData((result as unknown as CaregiverVetting) ?? { access: "locked" });
      });
    return () => { active = false; };
  }, [user?.id, caregiverId, refresh]);

  const setReady = async (ready: boolean) => {
    setSaving(true);
    setError(null);
    const { error: failure } = await supabase.rpc("set_caregiver_engagement_ready", { p_caregiver: caregiverId, p_ready: ready });
    setSaving(false);
    if (failure) setError("Your readiness confirmation could not be saved. Please try again.");
    else { setConfirming(false); setRefresh(value => value + 1); }
  };

  const openDoc = async (path: string, name: string) => {
    setOpening(path);
    setError(null);
    try {
      // Fetch the private file after permission checks, then preview it inside this window.
      // Never navigate an asynchronous about:blank popup in the embedded preview.
      const { data: blob, error: failure } = await supabase.storage.from("professional-documents").download(path);
      if (failure || !blob) throw failure || new Error("Missing document");
      setDocumentViewer({ url: URL.createObjectURL(blob), name });
    } catch {
      setError("This document could not be opened. Your access may have changed. Please try again.");
    } finally { setOpening(null); }
  };

  useEffect(() => () => { if (documentViewer) URL.revokeObjectURL(documentViewer.url); }, [documentViewer]);

  if (!data) return <div role="status" className="py-4 text-sm text-muted-foreground">{error ? <><p role="alert">{error}</p><Button variant="outline" size="sm" onClick={() => setRefresh(v => v + 1)}>Try again</Button></> : <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" />Loading review details</span>}</div>;
  if (data.access === "locked") return <p className="border-y py-4 text-sm text-muted-foreground">Sign in with confirmed family support access to review contact details and screening answers, or use access through an active caregiver Open profile. Early references and certificates require caregiver release through Open profile. Active care teams retain verification access. Identification stays private until you are ready to engage that caregiver.</p>;

  const stage = data.stage ?? "vetting";
  const released = canReviewMaterials(data.access, data.materials_released, data.active_care);
  const documents = (data.documents ?? []).filter(doc => canReviewDocument(data.access, stage, doc.document_type, released, data.active_care));
  const screening = data.screening ?? [];
  const references = released ? data.references ?? [] : [];

  return (
    <section className="border-y py-5 space-y-4 min-w-0">
      <div className="flex items-center gap-2 font-medium">
        <ShieldCheck className="h-4 w-4" />
        <h3>{data.full_name || "Caregiver review"}</h3>
        <Badge variant="secondary">{data.access === "open_profile" ? "Open profile" : data.access === "admin" ? "Admin access" : "Paid family access"}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">Review the caregiver's submitted answers and documents, contact their references and arrange a home visit before care begins. Tavara carries out this stage only when your family chooses Tavara coordinates.</p>
      {data.phone && <a href={`tel:${data.phone}`} className="flex items-center gap-2 text-sm font-medium"><Phone className="h-4 w-4" />{data.phone}</a>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {(data.access === "family_paid" || data.access === "open_profile") && <FamilyFirstVisitPlanner caregiverId={caregiverId} caregiverName={data.full_name} caregiverPhone={data.phone} />}
      <Tabs defaultValue="screening" className="min-w-0">
        <TabsList className="grid grid-cols-3 w-full h-auto">
          <TabsTrigger value="screening" className="whitespace-normal text-xs sm:text-sm">Screening ({screening.length})</TabsTrigger>
          <TabsTrigger value="references" className="whitespace-normal text-xs sm:text-sm">References{released ? ` (${references.length})` : ""}</TabsTrigger>
          <TabsTrigger value="documents" className="whitespace-normal text-xs sm:text-sm">Documents{released ? ` (${documents.length})` : ""}</TabsTrigger>
        </TabsList>
        <TabsContent value="screening" className="space-y-3">
          {!screening.length && <p className="py-3 text-sm text-muted-foreground">No submitted screening answers are available yet.</p>}
          {screening.map(set => <details key={set.id} open className="border-b pb-3">
            <summary className="cursor-pointer py-2 font-medium break-words">{set.title}<span className="block text-xs font-normal text-muted-foreground">Submitted {dateLabel(set.submitted_at)} · {set.answers.length} answers</span></summary>
            <div className="space-y-4 pt-3">{set.answers.map((answer, index) => <div key={index} className="space-y-1 min-w-0"><h4 className="text-sm font-medium break-words">{index + 1}. {answer.question}</h4><p className="text-sm whitespace-pre-wrap break-words text-muted-foreground">{screeningAnswerText(answer) || "No written answer or transcript is available for this question."}</p>{answer.edits?.length ? <details className="text-xs"><summary className="cursor-pointer text-muted-foreground">Edited {dateLabel(answer.edits[answer.edits.length - 1].edited_at)} · See edits ({answer.edits.length})</summary><ol className="mt-2 space-y-2 border-l-2 pl-3">{answer.edits.map((e, i) => <li key={i} className="space-y-0.5"><p className="text-muted-foreground">{dateLabel(e.edited_at)}, earlier answer:</p><p className="whitespace-pre-wrap break-words line-through decoration-muted-foreground/50">{e.previous_text || "(no earlier text)"}</p></li>)}</ol></details> : null}</div>)}</div>
          </details>)}
        </TabsContent>
        <TabsContent value="references" className="space-y-4">
          {!released && <div className="border-b py-3 space-y-2"><p className="flex items-center gap-2 font-medium text-sm"><Lock className="h-4 w-4" />Awaiting caregiver release</p><p className="text-sm text-muted-foreground">References become available when this caregiver chooses a paid Open profile subscription. Your family membership alone does not release their references. You can review screening answers and send a match request meanwhile.</p></div>}
          {released && <>
          <p className="text-sm text-muted-foreground">Contact each reference yourself. Submission alone does not mean a reference has been verified.</p>
          {!references.length && <p className="text-sm text-muted-foreground">No professional references have been submitted yet.</p>}
          {references.map(reference => <div key={reference.id} className="border-b pb-4 space-y-2 text-sm break-words">
            <h4 className="font-medium">{reference.name}</h4>
            <p className="text-muted-foreground">{reference.relationship || "Relationship not provided"}{reference.years_known ? ` · Known for ${reference.years_known}` : ""}</p>
            <Badge variant="outline">{reference.verified_at && reference.status === "verified" ? `Verified ${dateLabel(reference.verified_at)}` : "Submitted, verify directly"}</Badge>
            {reference.phone && <a href={`tel:${reference.phone}`} className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0" />{reference.phone}</a>}
            {reference.email && <a href={`mailto:${reference.email}`} className="flex items-start gap-2"><Mail className="h-4 w-4 shrink-0" /><span className="break-all">{reference.email}</span></a>}
            {!reference.phone && !reference.email && <p className="text-muted-foreground">No contact details provided.</p>}
          </div>)}
          </>}
        </TabsContent>
        <TabsContent value="documents" className="space-y-4">
          {released ? <p className="text-sm text-muted-foreground">Certificates and police certificates are released for your review. Confirm qualifications and check document dates and authenticity directly.</p> : <div className="border-b py-3 space-y-2"><p className="flex items-center gap-2 font-medium text-sm"><Lock className="h-4 w-4" />Awaiting caregiver release</p><p className="text-sm text-muted-foreground">Certificates and police certificates become viewable after the caregiver subscribes to Open profile. Active care teams retain verification access. Identification follows the readiness rule below.</p></div>}
          {released && !documents.length && <p className="text-sm text-muted-foreground">No documents are available at this stage.</p>}
          {documents.map(doc => <div key={doc.file_path} className="flex items-start justify-between gap-3 border-b pb-3 text-sm">
            <div className="min-w-0"><p className="flex items-center gap-2 font-medium"><FileText className="h-4 w-4 shrink-0" />{TYPE_LABEL[doc.document_type] ?? doc.document_type}</p><p className="break-all text-muted-foreground">{doc.file_name}</p><p className="text-xs text-muted-foreground">Uploaded {dateLabel(doc.created_at)} · {doc.verification_status === "verified" ? "Verified" : "Verification not confirmed"}</p></div>
            <Button size="sm" variant="outline" disabled={opening !== null} aria-label={`View ${doc.file_name}`} onClick={() => openDoc(doc.file_path, doc.file_name)}>{opening === doc.file_path ? <Loader2 className="h-4 w-4 animate-spin" /> : "View"}</Button>
          </div>)}
          {data.access !== "admin" && <div className="border-t pt-4 space-y-3">
            <p className="flex items-center gap-2 text-sm font-medium"><Lock className="h-4 w-4" />{stage === "ready_to_engage" ? "Identification available for engagement checks" : "Identification stays private during early vetting"}</p>
            {stage !== "ready_to_engage" ? <><p className="text-sm text-muted-foreground">After reviewing screening, references and certificates and discussing care with this caregiver, confirm you are ready to proceed. This opens ID for verification before care begins; it does not add a care team member or start billing.</p><Button variant="outline" onClick={() => setConfirming(true)}>Ready to engage this caregiver</Button></> : !data.active_care && <Button variant="outline" disabled={saving} onClick={() => setReady(false)}>Return to early vetting</Button>}
          </div>}
        </TabsContent>
      </Tabs>
      <Dialog open={documentViewer !== null} onOpenChange={open => { if (!open) setDocumentViewer(null); }}>
        <DialogContent className="max-w-4xl"><DialogHeader><DialogTitle className="break-all pr-6">{documentViewer?.name || "Document"}</DialogTitle></DialogHeader>
          {documentViewer && <><iframe title="Caregiver document" src={documentViewer.url} className="w-full h-[60vh] border rounded-md" /><Button asChild variant="outline"><a href={documentViewer.url} download={documentViewer.name}>Download document</a></Button></>}
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Ready to proceed with this caregiver?</AlertDialogTitle><AlertDialogDescription>Confirm that you have reviewed their screening answers, references and certificates and discussed your care arrangement. Their ID will become available to your family for verification. Care and billing do not start from this confirmation.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel disabled={saving}>Keep reviewing</AlertDialogCancel><AlertDialogAction disabled={saving} onClick={event => { event.preventDefault(); void setReady(true); }}>{saving ? "Saving" : "Confirm readiness"}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
};
