// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { trialNudgeRecord, trialNudgeMarker } from "../contactTrialNudge";

describe("contact trial nudge completion", () => {
  it("saves with a category accepted by admin_communications", () => {
    const record = trialNudgeRecord("signed-in-admin", "caregiver", "professional", "2026-12-05T11:29:00Z");
    expect(record.message_type).toBe("custom");
    expect(["email", "whatsapp", "custom"]).toContain(record.message_type);
    expect(record.admin_id).toBe("signed-in-admin");
    expect(record.target_user_id).toBe("caregiver");
    expect(record.sent_at).toBe("2026-12-05T11:29:00Z");
    expect(record.delivery_status).toBe("sent");
  });
  it("separates caregiver and family trial completion from other communications", () => {
    expect(trialNudgeRecord("admin", "caregiver", "professional").custom_message).toBe("professional contact trial nudge");
    expect(trialNudgeRecord("admin", "family", "family").custom_message).toBe("family contact trial nudge");
    expect(trialNudgeMarker("professional")).not.toBe(trialNudgeMarker("family"));
  });
});