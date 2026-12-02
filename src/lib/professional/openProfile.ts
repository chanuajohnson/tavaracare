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
