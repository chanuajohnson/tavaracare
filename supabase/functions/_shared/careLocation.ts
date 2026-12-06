/** An explicit care address wins even when it cannot be geocoded; never substitute the contact's home. */
export function primaryCareLocation(careLocation?: string | null, contactLocation?: string | null, contactAddress?: string | null) {
  return careLocation?.trim() || contactLocation?.trim() || contactAddress?.trim() || null;
}