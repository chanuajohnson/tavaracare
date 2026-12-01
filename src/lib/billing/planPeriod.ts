// Monthly plan period helpers. Paid plans renew one calendar month after the payment date.
export function nextRenewal(paidAt?: string | null): Date | null {
  if (!paidAt) return null;
  const d = new Date(paidAt);
  if (isNaN(d.getTime())) return null;
  const r = new Date(d);
  r.setMonth(r.getMonth() + 1);
  // Clamp month overflow (e.g. Jan 31 -> Feb 28/29)
  if (r.getDate() !== d.getDate()) r.setDate(0);
  return r;
}
export const fmtDate = (d?: Date | string | null) =>
  d ? new Date(d).toLocaleDateString("en-TT", { day: "numeric", month: "short", year: "numeric" }) : "Not set";
