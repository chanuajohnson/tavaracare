// First visit planning: families arrange a trial visit or a first care day directly with a caregiver.
// Tavara arranges it only for families on "Tavara coordinates for you".
export type VisitType = "trial_visit" | "first_care_day";
export type VisitStatus = "proposed" | "confirmed" | "new_time_requested" | "cancelled" | "completed";

export interface FirstVisit {
  id: string;
  family_id: string;
  caregiver_id: string;
  visit_type: VisitType;
  visit_date: string;
  start_time: string;
  duration_hours: number;
  family_notes: string | null;
  caregiver_note: string | null;
  checklist: Record<string, boolean>;
  status: VisitStatus;
  outcome: string | null;
  updated_at: string;
  mine_as: "family" | "caregiver";
  other_name: string | null;
  other_phone: string | null;
  other_area: string | null;
}

// Safety checks a family confirms before inviting someone into their home.
export const SAFETY_CHECKS = [
  { id: "screening", label: "I read their screening answers, including any edits" },
  { id: "references", label: "I called at least one reference" },
  { id: "documents", label: "I checked their certificates and police certificate, or asked to see them" },
  { id: "id_at_door", label: "I will check their ID matches their name when they arrive" },
  { id: "someone_home", label: "Another adult will be home for this visit" },
  { id: "terms", label: "We agreed the hours and pay for this visit in writing (WhatsApp is fine)" },
] as const;

export function allSafetyChecksDone(checklist: Record<string, boolean>): boolean {
  return SAFETY_CHECKS.every(c => checklist[c.id] === true);
}

export const VISIT_TYPE_LABEL: Record<VisitType, string> = {
  trial_visit: "Trial visit",
  first_care_day: "First care day",
};

export const VISIT_STATUS_LABEL: Record<VisitStatus, string> = {
  proposed: "Waiting for caregiver",
  confirmed: "Confirmed",
  new_time_requested: "Caregiver asked for another time",
  cancelled: "Cancelled",
  completed: "Visit done",
};

export function isOpenVisit(status: VisitStatus): boolean {
  return status === "proposed" || status === "confirmed" || status === "new_time_requested";
}

export function formatVisitWhen(date: string, time: string): string {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(`${date}T00:00:00`);
  const day = d.toLocaleDateString("en-TT", { weekday: "short", day: "numeric", month: "short" });
  const hour12 = ((h + 11) % 12) + 1;
  return `${day}, ${hour12}:${String(m || 0).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export function whatsAppLink(phone: string | null | undefined, text: string): string | null {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length < 7) return null;
  const full = digits.length === 7 ? `1868${digits}` : digits.length === 10 && digits.startsWith("868") ? `1${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}

export function familyVisitMessage(v: Pick<FirstVisit, "visit_type" | "visit_date" | "start_time" | "duration_hours">, caregiverName?: string | null): string {
  const first = (caregiverName || "").split(" ")[0];
  return `Hi${first ? ` ${first}` : ""}, this is the family you connected with on Tavara.Care. We'd like to plan a ${VISIT_TYPE_LABEL[v.visit_type].toLowerCase()} on ${formatVisitWhen(v.visit_date, v.start_time)} for about ${v.duration_hours} hours. You can confirm or suggest another time on your Tavara dashboard. Please bring your ID. Thank you!`;
}
