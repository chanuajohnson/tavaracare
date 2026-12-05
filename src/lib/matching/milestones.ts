/** Match milestones families and caregivers record after reaching out. Keys match the DB check list. */
export const MATCH_MILESTONES = [
  { key: "contacted", label: "We got in touch", success: true },
  { key: "spoke", label: "We spoke about care", success: true },
  { key: "not_a_fit_hours", label: "Not a fit: hours don't match", success: true },
  { key: "not_a_fit_location", label: "Not a fit: location", success: true },
  { key: "not_a_fit_other", label: "Not a fit: other reason", success: true },
  { key: "visit_arranged", label: "First visit arranged", success: true },
  { key: "care_started", label: "Care has started", success: true },
] as const;
export type MilestoneKey = typeof MATCH_MILESTONES[number]["key"];
export const milestoneLabel = (k: string) => MATCH_MILESTONES.find(m => m.key === k)?.label ?? k.replace(/_/g, " ");
/** Hours overlap below this shows a "hours may not match" warning on match cards (cards are never hidden for hours). */
export const LOW_SCHEDULE_OVERLAP = 40;
export const hoursMayNotMatch = (score?: number | null) => typeof score === "number" && score < LOW_SCHEDULE_OVERLAP;
