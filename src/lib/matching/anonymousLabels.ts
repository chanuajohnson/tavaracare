/**
 * Shared privacy-safe labels so match lists and public listings name the same
 * family or caregiver the same way (initials + general area, or first name).
 */
export const getInitials = (name?: string | null, fallback = "F"): string => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || fallback;
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getGeneralArea = (location?: string | null): string => {
  if (!location) return "Trinidad & Tobago";
  const parts = location.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) return parts.slice(-2).join(", ");
  if (parts.length === 2) {
    const streetPattern = /\d|drive|street|road|avenue|block|lane|crescent|close|terrace/i;
    if (streetPattern.test(parts[0])) return parts[1];
  }
  return location;
};

export const familyListingLabel = (location?: string | null) => `Family in ${getGeneralArea(location)}`;
