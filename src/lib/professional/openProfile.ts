// Caregiver "Open profile": optional monthly opt-in so families see the caregiver's
// contact details before the family has paid. Opens only after an admin confirms
// the bank transfer (status = 'active'). Price is set by Tavara; null = not yet confirmed.
export type OpenProfileStatus = "requested" | "active" | "ended";
export interface OpenProfileRow {
  professional_id: string;
  status: OpenProfileStatus;
  payment_reference?: string | null;
  paid_at?: string | null;
  admin_notes?: string | null;
}
export const OPEN_PROFILE_PRICE_TTD: string | null = "$169 TTD ($25 USD)";
export const openProfilePriceLabel = () =>
  OPEN_PROFILE_PRICE_TTD ? `${OPEN_PROFILE_PRICE_TTD} a month` : "Monthly fee, confirmed by Tavara";

export const OPEN_PROFILE_PROS = [
  "Families can call or message you as soon as they find your profile",
  "Families with paid access can review your references and certificates without waiting for release",
  "A complete, reviewable profile can help families decide whether your experience fits their needs",
];
export const OPEN_PROFILE_CONS = [
  "It is a monthly cost, and more calls do not guarantee a family will choose you",
  "You may hear from families who are only asking questions",
  "Your phone number is seen by more people, so only opt in if you are comfortable",
];

/** Do families see this caregiver's contact details before paying? */
export const isOpenProfile = (row?: OpenProfileRow | null) => row?.status === "active";

/**
 * Short, price-free lines the guide reels use, so the reels change whenever the
 * Open profile rules change here. Never promise a match or faster placement.
 */
export const OPEN_PROFILE_GUIDE = {
  withoutIt: "Without Open profile: you stay anonymous until a family pays to contact caregivers.",
  withIt: "With Open profile: signed-in families see your contact details right away.",
  releases: "Families with paid access can also review your references and certificates. Your ID stays private until you are ready to engage.",
  forFamilies: "Some caregivers turn on Open profile, so you can contact them right away.",
  pro: "Families who are ready to arrange care can reach you sooner.",
  con: "It is a monthly cost and does not guarantee work.",
};
