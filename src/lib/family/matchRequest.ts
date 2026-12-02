export const MATCH_REQUEST_PREFIX = "[Family match request]";
export const isFamilyMatchRequest = (message: string) => message.startsWith(MATCH_REQUEST_PREFIX);

export function matchRequestLabel(status?: string): string {
  if (status === "pending") return "Match request sent";
  if (status === "accepted") return "Caregiver accepted your request";
  if (status === "declined") return "Caregiver declined your request";
  return "Request a match";
}