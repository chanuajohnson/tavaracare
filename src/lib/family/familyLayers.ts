// Family self-serve layers. Prices mirror project memory (self-serve family model).
// Access opens only after an admin confirms the bank transfer (status = 'active').
export type FamilyLayerId = "diy" | "app_tools" | "coordination";
export type FamilyLayerStatus = "requested" | "active";

export interface FamilyLayerRow {
  id?: string;
  family_id: string;
  layer: FamilyLayerId;
  status: FamilyLayerStatus;
  payment_reference?: string | null;
  paid_at?: string | null;
  admin_notes?: string | null;
}

export interface FamilyLayer {
  id: FamilyLayerId;
  rank: number;
  name: string;
  priceUsd: string;
  priceTtd: string;
  short: string;
  includes: string[];
}

export const FAMILY_LAYERS: FamilyLayer[] = [
  {
    id: "diy",
    rank: 1,
    name: "Do it yourself guide",
    priceUsd: "$25 USD",
    priceTtd: "$169.85 TTD",
    short: "Step by step guide so you can arrange care on your own.",
    includes: [
      "Clear next step for every stage of arranging care",
      "Contact caregivers directly",
      "Checklists for references, documents and a trial shift",
    ],
  },
  {
    id: "app_tools",
    rank: 2,
    name: "Guide plus app tools",
    priceUsd: "$50 USD",
    priceTtd: "$339.70 TTD",
    short: "Everything in the guide, plus the tools to run care day to day.",
    includes: [
      "Everything in the do it yourself guide",
      "Care plans, shifts and caregiver schedule",
      "Medication tracking and daily care logs",
      "Caregiver payment records and training",
    ],
  },
  {
    id: "coordination",
    rank: 3,
    name: "Tavara coordinates for you",
    priceUsd: "From $150 USD",
    priceTtd: "From $1,019 TTD",
    short: "We handle the coordination with you, step by step.",
    includes: [
      "Everything in guide plus app tools",
      "Tavara coordinates each stage with your family",
      "Priority support on WhatsApp",
    ],
  },
];

export const getLayer = (id?: string | null) => FAMILY_LAYERS.find((l) => l.id === id) ?? null;

/** Active layer only when an admin has confirmed payment. */
export function activeLayer(row?: FamilyLayerRow | null): FamilyLayer | null {
  if (!row || row.status !== "active") return null;
  return getLayer(row.layer);
}

/** Does the family's paid layer include the given layer's benefits? */
export function hasAccess(row: FamilyLayerRow | null | undefined, needed: FamilyLayerId): boolean {
  const active = activeLayer(row);
  const need = getLayer(needed);
  return !!active && !!need && active.rank >= need.rank;
}

export interface GuideStep {
  /** Family journey step ids that, when complete, mark this guide step done. */
  journeyIds?: number[];
  title: string;
  what: string;
  how: string;
  link: string;
  linkLabel: string;
  /** Where "Edit" goes once the step is done, so saved answers load. */
  editLink?: string;
  /** Open to every family, before any payment. */
  free?: boolean;
  /** Once the family has an active care team, show "View care team" and "View other caregivers" instead of Edit. */
  careTeamLinks?: boolean;
}

export const DIY_GUIDE_STEPS: GuideStep[] = [
  { title: "Tell us about your loved one", what: "Share the care needed, schedule and area.", how: "Complete your family registration. It takes about 5 minutes.", link: "/registration/family", editLink: "/registration/family?edit=true", linkLabel: "Open registration", free: true, journeyIds: [1] },
  { title: "Check your readiness", what: "See where your family is today and what to prepare.", how: "Answer the short care assessment.", link: "/family/care-assessment", editLink: "/family/care-assessment?mode=edit", linkLabel: "Open assessment", free: true, journeyIds: [18] },
  { title: "Review available caregivers", what: "Look at caregivers who are available now.", how: "Read each profile, experience and care type.", link: "/urgent-caregivers", linkLabel: "See available caregivers", journeyIds: [4] },
  { title: "Contact and talk to caregivers", what: "Speak with two or three caregivers yourself.", how: "Ask about experience, availability, care rate and the no personal phone rule during shifts.", link: "/urgent-caregivers", linkLabel: "Choose a caregiver", journeyIds: [9], careTeamLinks: true },
  { title: "Check references and documents", what: "Vet your caregiver: ID, professional certificates, police certificate, references and screening answers.", how: "You are responsible for this. See originals of ID and professional certificates, call at least two references, read their screening answers and do an in-person visit before care starts.", link: "/family/onboarding-checklist", linkLabel: "Open checklist", journeyIds: [9] },
  { title: "Agree the care plan and terms", what: "Agree days, hours, care rate, duties and what happens on holidays.", how: "Write it down in your onboarding checklist so everyone has the same copy.", link: "/family/onboarding-checklist", linkLabel: "Open checklist", journeyIds: [10] },
  { title: "Start with a trial shift", what: "Begin with one trial shift before committing.", how: "Be present, watch how care is given, then decide together.", link: "/family/care-management", linkLabel: "Open care management", journeyIds: [16, 11] },
  { title: "Run care each day", what: "Keep shifts, medication and daily notes in one place.", how: "Use care management to plan shifts and read daily care logs.", link: "/family/care-management", linkLabel: "Open care management", journeyIds: [11] },
];

/**
 * Billing rule: app tools are open to every family so they can set up early.
 * Billing for the chosen layer starts once care is running, i.e. the family
 * has an active caregiver on their care team.
 */
export function billingState(row: FamilyLayerRow | null | undefined, careIsRunning: boolean): "setup" | "billing_due" | "paid" {
  if (activeLayer(row)) return "paid";
  return careIsRunning ? "billing_due" : "setup";
}
