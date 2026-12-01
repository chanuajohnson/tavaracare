export type VettingAccess = "locked" | "family_paid" | "open_profile" | "admin";
export type ReviewStage = "vetting" | "ready_to_engage";
export interface VettingDocument {
  document_type: string;
  file_name: string;
  file_path: string;
  created_at: string;
  verification_status: string | null;
}
export interface VettingReference {
  id: string;
  name: string;
  relationship: string | null;
  years_known: string | null;
  phone: string | null;
  email: string | null;
  status: string | null;
  verified_at: string | null;
}
export interface ScreeningAnswer {
  question: string;
  text_response: string | null;
  transcript: string | null;
}
export interface ScreeningReview {
  id: string;
  title: string;
  status: string;
  submitted_at: string;
  answers: ScreeningAnswer[];
}
export interface CaregiverVetting {
  access: VettingAccess;
  stage?: ReviewStage;
  active_care?: boolean;
  full_name?: string | null;
  phone?: string | null;
  documents?: VettingDocument[];
  references?: VettingReference[];
  screening?: ScreeningReview[];
}

// Defence in depth only: the RPC and private file policy enforce this same rule.
export function canReviewDocument(access: VettingAccess, stage: ReviewStage, type: string): boolean {
  if (access === "admin") return true;
  if (access !== "family_paid" && access !== "open_profile") return false;
  return type === "certificate" || type === "police_certificate" || type === "background_check" || (type === "identification" && stage === "ready_to_engage");
}

export function screeningAnswerText(answer: ScreeningAnswer): string {
  return answer.text_response?.trim() || answer.transcript?.trim() || "";
}