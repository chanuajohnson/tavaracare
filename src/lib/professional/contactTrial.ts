export interface ContactTrialRow {
  professional_id?: string;
  family_id?: string;
  status: string;
  requested_at: string;
  approved_at: string | null;
  expires_at: string | null;
}

/** Display only: the server independently checks approval and expiry on every chat. */
export function contactTrialState(row?: ContactTrialRow | null, now = Date.now()) {
  if (!row) return "available";
  if (row.status === "requested") return "pending";
  if (row.status === "declined") return "declined";
  const start = Date.parse(row.approved_at ?? "");
  const end = Date.parse(row.expires_at ?? "");
  return row.status === "active" && start <= now && end > now ? "active" : "expired";
}

export const CONTACT_TRIAL_TERMS = "One free seven-day contact trial, starting when Tavara approves your request. Chat directly with eligible families on WhatsApp where a number is saved. No automatic charge and no guarantee of replies or care arrangements. This does not activate paid Open profile or release private records, documents or references.";
export const FAMILY_CONTACT_TRIAL_TERMS = "One free seven-day contact trial, starting when Tavara approves your request. Chat directly with eligible caregivers on WhatsApp where a number is saved. No automatic charge or guarantee of a care arrangement. This is not a paid support layer or Tavara coordination, and does not change private-record, reference or document access.";