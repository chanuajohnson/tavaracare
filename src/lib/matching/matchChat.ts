/** Digits-only WhatsApp number for wa.me links; 7-digit local T&T numbers get the 1868 prefix. */
export function normalizeWhatsApp(raw?: string | null): string | null {
  const d = (raw || "").replace(/\D/g, "");
  if (d.length === 7) return `1868${d}`;
  if (d.length === 10 && d.startsWith("868")) return `1${d}`;
  return d.length >= 10 ? d : null;
}
