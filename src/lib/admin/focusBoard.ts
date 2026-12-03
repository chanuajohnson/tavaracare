// Admin focus board: sorts families and caregivers into the stage they are at,
// so the admin can see each day who is closest to a paid plan and nudge them.
// Pure logic, no data fetching, so stage rules are testable.
export type FocusPerson = {
  id: string; role: "family" | "professional"; full_name: string | null; email: string | null;
  phone: string | null; address: string | null; care_types: string[] | null; created_at: string;
  layerStatus?: "requested" | "active" | null; activeTeam?: number;
  docs?: number; references?: number; screeningDone?: boolean;
  openProfile?: "requested" | "active" | "ended" | null;
};
export type StageId =
  | "fam_signup" | "fam_profile_done" | "fam_layer_requested" | "fam_paid_no_team" | "fam_active"
  | "cg_registered" | "cg_vetting" | "cg_ready" | "cg_open_requested" | "cg_open_active" | "cg_on_team";

export type Stage = { id: StageId; label: string; focus: string; priority: number; subject: string; body: (first: string) => string };

const SIGN = "\n\nWarm regards,\nChanua\nTavara.Care\nWhatsApp: +1 868 786 5357";

export const STAGES: Record<StageId, Stage> = {
  fam_layer_requested: { id: "fam_layer_requested", priority: 1, label: "Family chose a plan, payment not confirmed", focus: "Confirm the bank transfer, then unlock access.",
    subject: "Your Tavara support plan: next step",
    body: (n) => `Hi ${n},\n\nThank you for choosing a Tavara support plan for your family. Once your bank transfer is through, reply to this email with the reference and I will open your access, including caregiver contact details.\n\nYou can see the payment details on your dashboard: https://tavara.care/dashboard/family${SIGN}` },
  cg_open_requested: { id: "cg_open_requested", priority: 1, label: "Caregiver asked for Open profile, payment not confirmed", focus: "Confirm the bank transfer, then switch Open profile on.",
    subject: "Your Open profile on Tavara",
    body: (n) => `Hi ${n},\n\nThanks for asking to turn on Open profile. Once your monthly payment is through, reply with the bank reference and I will switch it on, so signed-in families can see your contact details right away.\n\nPayment details are on your dashboard: https://tavara.care/dashboard/professional${SIGN}` },
  fam_paid_no_team: { id: "fam_paid_no_team", priority: 2, label: "Paid family, no caregiver on the team yet", focus: "Help them contact and vet caregivers so care can start.",
    subject: "Caregivers you can contact now",
    body: (n) => `Hi ${n},\n\nYour Tavara access is open. You can now see caregiver contact details, read their screening answers and request a match.\n\nStart here: https://tavara.care/dashboard/family\n\nRemember to check documents and references and do a home visit before care starts. If you would like Tavara to coordinate this for you, just reply.${SIGN}` },
  fam_profile_done: { id: "fam_profile_done", priority: 3, label: "Family shared care needs, no plan yet", focus: "Invite them to choose a support layer.",
    subject: "Ready for the next step in arranging care?",
    body: (n) => `Hi ${n},\n\nThank you for telling us about your loved one. Caregivers available in your area are on your dashboard now, shown anonymously.\n\nTo see their contact details, choose the support layer that fits your family: do it yourself, the full app tools, or let Tavara coordinate care for you, as we would for our own loved one. Details: https://tavara.care/dashboard/family${SIGN}` },
  cg_ready: { id: "cg_ready", priority: 3, label: "Caregiver ready, not on a care team", focus: "Offer Open profile or explain families will review them.",
    subject: "Your Tavara profile is ready for families",
    body: (n) => `Hi ${n},\n\nYour profile, documents and screening are complete, so families can now review you. Families vet the caregivers they contact, and you should also be comfortable with any family before you agree to work with them.\n\nOptional: turn on Open profile so signed-in families see your contact details right away. It is a monthly fee and does not guarantee work. Details: https://tavara.care/dashboard/professional${SIGN}` },
  fam_signup: { id: "fam_signup", priority: 4, label: "Family signed up only", focus: "Ask them to tell us about their loved one.",
    subject: "Tell us about your loved one",
    body: (n) => `Hi ${n},\n\nWelcome to Tavara. The first step is free: tell us about your loved one, the care needed, days and area. It takes about five minutes.\n\nStart here: https://tavara.care/dashboard/family\n\nIt helps if you also add your WhatsApp number to your account so we can reach you quickly.${SIGN}` },
  cg_vetting: { id: "cg_vetting", priority: 4, label: "Caregiver finishing documents, references or screening", focus: "Nudge them to finish what is missing.",
    subject: "A few items left on your Tavara profile",
    body: (n) => `Hi ${n},\n\nYou are close. Families review your documents, references and screening answers before they contact you, so please finish what is left on your dashboard: https://tavara.care/dashboard/professional\n\nPlease submit accurate, verifiable documents.${SIGN}` },
  cg_registered: { id: "cg_registered", priority: 5, label: "Caregiver signed up only", focus: "Ask them to complete registration and screening.",
    subject: "Finish setting up your Tavara profile",
    body: (n) => `Hi ${n},\n\nWelcome to Tavara. Please complete your registration and screening questions so families can find you: https://tavara.care/dashboard/professional${SIGN}` },
  cg_open_active: { id: "cg_open_active", priority: 6, label: "Caregiver with Open profile", focus: "Check in on family contacts.",
    subject: "Checking in", body: (n) => `Hi ${n},\n\nJust checking in on how family contacts are going. Reply anytime if you need help.${SIGN}` },
  fam_active: { id: "fam_active", priority: 7, label: "Family with care running", focus: "Keep care steady, plan fill-in cover.",
    subject: "Checking in on care", body: (n) => `Hi ${n},\n\nJust checking in on how care is going. A good next step is adding a fill-in caregiver for days off.${SIGN}` },
  cg_on_team: { id: "cg_on_team", priority: 7, label: "Caregiver on a care team", focus: "Support, plan day-off cover.",
    subject: "Checking in", body: (n) => `Hi ${n},\n\nJust checking in. Remember to plan cover for your day off on your dashboard.${SIGN}` },
};

export function stageOf(p: FocusPerson): StageId {
  if (p.role === "family") {
    if ((p.activeTeam ?? 0) > 0) return "fam_active";
    if (p.layerStatus === "active") return "fam_paid_no_team";
    if (p.layerStatus === "requested") return "fam_layer_requested";
    if (p.address && (p.care_types?.length ?? 0) > 0) return "fam_profile_done";
    return "fam_signup";
  }
  if ((p.activeTeam ?? 0) > 0) return "cg_on_team";
  if (p.openProfile === "active") return "cg_open_active";
  if (p.openProfile === "requested") return "cg_open_requested";
  const ready = (p.docs ?? 0) >= 3 && (p.references ?? 0) >= 2 && !!p.screeningDone;
  if (ready) return "cg_ready";
  if ((p.docs ?? 0) > 0 || (p.references ?? 0) > 0 || p.screeningDone) return "cg_vetting";
  return "cg_registered";
}

export const firstName = (n: string | null) => (n ?? "").trim().split(/\s+/)[0] || "there";

export function mailtoFor(p: FocusPerson): string | null {
  if (!p.email) return null;
  const s = STAGES[stageOf(p)];
  return `mailto:${p.email}?subject=${encodeURIComponent(s.subject)}&body=${encodeURIComponent(s.body(firstName(p.full_name)))}`;
}

/** wa.me link with the same stage nudge; null when no usable WhatsApp number. */
export function whatsappFor(p: FocusPerson): string | null {
  let d = (p.phone ?? "").replace(/\D/g, "");
  if (d.length === 7) d = "1868" + d;
  else if (d.length === 10 && d.startsWith("868")) d = "1" + d;
  if (d.length < 10) return null;
  const s = STAGES[stageOf(p)];
  const text = s.body(firstName(p.full_name)).replace(/\n\nWarm regards[\s\S]*$/, "\n\nChanua, Tavara.Care");
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}
