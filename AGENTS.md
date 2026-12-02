
- Reel Studio (src/lib/reel): renderer is a pure drawFrame(ctx,t,spec,assets); family and caregiver data reach it only via admin-checked consent-gated RPCs (get_reel_safe_need, get_reel_safe_caregiver) plus client redact(), so no PII can enter reels, captions or logs.
- Family support layers live in `src/lib/family/familyLayers.ts` + `family_layer_access` table; only admins set status `active` (RLS), because access must open only after a confirmed bank transfer.
- Professional journey step ids stay stable; display order comes from `PROFESSIONAL_STEP_ORDER` in `src/hooks/professional/stepDefinitions.ts`, because many checks key off numeric ids.
- Caregiver dashboard and bottom-left TAV consume the canonical professional definitions through the shared progress hook; optional Open profile is excluded from next-required-step selection to avoid payment blocking setup.
- Caregiver-found nudges resolve the family's recorded support layer through `caregiverFoundMode`; only active coordination gets Tavara-led wording so unpaid or self-serve families are not promised coordination.
- Guide/screening reels use `src/lib/reel/guideReel.ts` (slide engine) and the admin-only `get_reel_screening_sets` RPC, which strips names server-side; sentences failing `containsUnsafe` are dropped.
- Family billing: app tools stay open for setup; billing for the chosen layer starts when the family has an active care team member (billingState in familyLayers.ts), because families should set up before care runs.
- Caregiver Open profile (src/lib/professional/openProfile.ts + caregiver_open_profile table): families see a caregiver's contact details early only when status is 'active', which only admins set after a confirmed bank transfer.

- Family vetting uses get_caregiver_vetting_details: caregiver subscription release gates early references/certificates/police certificates, active care teams retain access, ID uses readiness/active-care stages, and the same private helper controls storage to prevent UI bypasses.
- Elevated stage and screening-token operations live in app_vetting_private behind invoker API wrappers; token submissions cannot list sessions or change internal evaluations, because private review data must not bypass family access.
- Family onboarding review links preserve completed checklist items and open saved family summaries plus care-team vetting; both police_certificate and legacy background_check document types use the same stage rule so earlier uploads remain reachable.
- Monthly plan dates: renewal = paid_at + 1 calendar month (src/lib/billing/planPeriod.ts), because layers and Open profile bill monthly.
- Sign-up requires a WhatsApp number (normalised in src/lib/phone.ts) saved by handle_new_user from signup metadata phone_number, because families and caregivers are contacted on WhatsApp.
- Family match requests use the existing caregiver_chat_requests inbox via a session-derived, deduplicating request_caregiver_match RPC; automated assignments remain separate so expressing interest cannot start care or replace algorithmic matches.
- Private document previews download through Supabase storage permissions and use revocable blob URLs in an in-app dialog, because embedded previews cannot reliably navigate asynchronous blank popups.
- Family support uses a controlled, initially closed Collapsible and expands for its payment-details hash link; payment status belongs inside PaymentRecordsBanner with unframed tickers so the dashboard does not duplicate plan summaries or nest payment cards.
- Guide reel Open profile copy comes from OPEN_PROFILE_GUIDE in src/lib/professional/openProfile.ts, so reels update when the rules change; slide timing is auto (3-7s by text) unless the admin sets seconds.
- Admin Today's focus board (src/lib/admin/focusBoard.ts + AdminFocusBoard on /dashboard/admin) classifies people by stage client-side and nudges by mailto/copy, because no email-sending service is connected yet.
