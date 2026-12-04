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
  edited_at?: string | null;
  edits?: { previous_text: string | null; new_text: string; edited_at: string }[];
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
  materials_released?: boolean;
  full_name?: string | null;
  phone?: string | null;
  documents?: VettingDocument[];
  references?: VettingReference[];
  screening?: ScreeningReview[];
}

// Defence in depth only: the RPC and private file policy enforce this same rule.
export function canReviewMaterials(access: VettingAccess, released = false, activeCare = false): boolean {
  return access === "admin" || ((access === "family_paid" || access === "open_profile") && (released || activeCare));
}

export function canReviewDocument(access: VettingAccess, stage: ReviewStage, type: string, released = false, activeCare = false): boolean {
  if (access === "admin") return true;
  if (access !== "family_paid" && access !== "open_profile") return false;
  if (type === "identification") return stage === "ready_to_engage";
  return canReviewMaterials(access, released, activeCare) && ["certificate", "police_certificate", "background_check"].includes(type);
}

export function screeningAnswerText(answer: ScreeningAnswer): string {
  return answer.text_response?.trim() || answer.transcript?.trim() || "";
}