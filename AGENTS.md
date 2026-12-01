
- Reel Studio (src/lib/reel): renderer is a pure drawFrame(ctx,t,spec,assets); family and caregiver data reach it only via admin-checked consent-gated RPCs (get_reel_safe_need, get_reel_safe_caregiver) plus client redact(), so no PII can enter reels, captions or logs.
- Family support layers live in `src/lib/family/familyLayers.ts` + `family_layer_access` table; only admins set status `active` (RLS), because access must open only after a confirmed bank transfer.
