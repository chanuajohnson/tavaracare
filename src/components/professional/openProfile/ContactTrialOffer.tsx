import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useContactTrial } from "@/hooks/professional/useContactTrial";
import { CONTACT_TRIAL_TERMS, FAMILY_CONTACT_TRIAL_TERMS } from "@/lib/professional/contactTrial";

export function ContactTrialOffer({ paidActive = false, kind = "professional" }: { paidActive?: boolean; kind?: "professional" | "family" }) {
  const { user } = useAuth();
  const trial = useContactTrial(user?.id, kind);
  const [consent, setConsent] = useState(false);
  if (!user || paidActive) return null;
  return <section aria-label="Seven-day contact trial" className="border-t pt-4 space-y-3 text-sm">
    <h3 className="font-semibold">Or try {kind === "family" ? "caregiver" : "family"} contact free for seven days</h3>
    <p className="text-muted-foreground">{kind === "family" ? FAMILY_CONTACT_TRIAL_TERMS : CONTACT_TRIAL_TERMS}</p>
    <p>{kind === "family" ? "If you and a caregiver want to move forward, message Tavara on " : "If you and a family want to move forward, ask the family to message Tavara on "}<a className="text-primary underline" href="https://wa.me/18687865357" target="_blank" rel="noreferrer">WhatsApp</a>. Tavara will guide you through the existing access and payment steps. A WhatsApp message alone does not open private records.</p>
    {trial.isLoading ? <p>Checking trial availability...</p> : trial.isError ? <><p role="alert">We couldn't check your trial. Please try again.</p><Button variant="outline" onClick={() => trial.refetch()}>Try again</Button></> : trial.state === "available" ? <>
      <label className="flex items-start gap-3"><Checkbox checked={consent} onCheckedChange={v => setConsent(v === true)} className="mt-1" /><span>I choose the contact-only trial and understand Tavara must approve it first.</span></label>
      <Button className="h-auto whitespace-normal" variant="outline" disabled={!consent || trial.request.isPending} onClick={() => trial.request.mutate()}>{trial.request.isPending ? "Sending request" : "Request seven-day free trial"}</Button>
    </> : trial.state === "pending" ? <><Badge variant="secondary">Trial awaiting approval</Badge><p>Your seven days have not started. Tavara reviews your request manually.</p></> : trial.state === "active" ? <><Badge>Contact trial active</Badge><p>Started {new Date(trial.data?.approved_at ?? "").toLocaleString()}. Ends {new Date(trial.data?.expires_at ?? "").toLocaleString()}.</p><p>Open your matches and choose {kind === "family" ? "Chat with Caregiver" : "Chat with Family"}. Keep your {kind === "family" ? "care needs" : "availability"} current. Contact access closes at the end of the trial unless existing paid access applies.</p></> : <p>{trial.state === "declined" ? "Your trial request was not approved." : "Your seven-day contact trial has ended."} You can still choose {kind === "family" ? "a monthly support layer" : "monthly Open profile"}. There is no automatic charge.</p>}
  </section>;
}