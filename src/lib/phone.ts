// WhatsApp number normalisation. 7-digit local numbers get the Trinidad and Tobago 1868 prefix.
export function normalizeWhatsApp(raw: string): string | null {
  const digits = (raw || "").replace(/\D/g, "");
  if (digits.length === 7) return `+1868${digits}`;
  if (digits.length === 10 && digits.startsWith("868")) return `+1${digits}`;
  if (digits.length >= 10 && digits.length <= 15) return `+${digits}`;
  return null;
}
