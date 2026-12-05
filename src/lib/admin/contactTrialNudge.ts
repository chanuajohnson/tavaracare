export const TRIAL_NUDGE_TYPE = "custom" as const;
export const trialNudgeMarker = (kind: "professional" | "family") => `${kind} contact trial nudge`;

/** Use the existing communication category; the marker isolates trial completion from other nudges. */
export function trialNudgeRecord(adminId: string, subjectId: string, kind: "professional" | "family", sentAt = new Date().toISOString()) {
  return {
    admin_id: adminId,
    target_user_id: subjectId,
    message_type: TRIAL_NUDGE_TYPE,
    custom_message: trialNudgeMarker(kind),
    sent_at: sentAt,
    delivery_status: "sent" as const,
  };
}