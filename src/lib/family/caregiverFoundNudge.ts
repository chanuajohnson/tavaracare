import { PRODUCTION_BASE_URL } from "../../utils/urlConstants";

type SupportLayer = { layer: string; status: string };

/** Only confirmed coordination access warrants Tavara-led wording. */
export function caregiverFoundMode(layer?: SupportLayer | null): "coordination" | "family_led" {
  return layer?.layer === "coordination" && layer.status === "active"
    ? "coordination"
    : "family_led";
}

export function buildCaregiverFoundNudge(userName: string, layer?: SupportLayer | null): string {
  const firstName = userName?.split(" ")[0] || "there";
  const introduction = `Hi ${firstName}! 💙 Chan from Tavara Care.\n\n`;
  const nextSteps = caregiverFoundMode(layer) === "coordination"
    ? `Your Tavara coordinates support is active. We can help you review available caregivers and coordinate the next steps with your family.

Could you share a suitable time for a call? Together we can review caregiver options, confirm your care schedule and plan a start date.`
    : `You can review available caregivers and choose who to contact for your loved one's care.

Here are your next steps:
1. Review caregiver profiles, experience and availability.
2. Contact caregivers directly once your family's paid contact access is active. An active caregiver Open profile gives signed-in families contact access earlier.
3. Review verification documents, references and screening answers as they become available, and arrange a home visit yourself.
4. Agree the care schedule, terms and a trial shift directly with your chosen caregiver.

Tavara coordination is optional and available through the Tavara coordinates support layer.`;
  return `${introduction}${nextSteps}\n\nView your care options: ${PRODUCTION_BASE_URL}/dashboard/family\n\nQuestions? Just reply here!\nChan, Tavara Care 💙`;
}