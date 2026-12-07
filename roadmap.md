# Reel Studio fixes

- [x] Replace the rough map with accurate Trinidad and Tobago outlines and privacy-safe regional pin placement.
- [x] Keep every care-needs chip inside its card and explain the empty preview before a family is chosen.
- [x] Replace long sign-in query links with existing short registration addresses in the reel and caption.
- [x] Render representative frames, run reel tests, and check the build log.
- [x] Include the family's transportation, gender preference, certification and reliability requirements without exposing private wording.
- [x] Add an editable bold WhatsApp channel invitation to the ending and caption.
- [x] Set the real WhatsApp channel invite URL and use the searchable channel name on screen.
- [x] Test the expanded care scene and ending, then check the build.
- [x] Explain the family consent filter and keep anonymous family reels consent-only.
- [x] Add a consent-gated caregiver-available reel with safe area, skills and availability.
- [x] Test both reel directions and check the build.
- [x] Add /caregiver and /register as aliases without changing any existing route.
- [x] Use the friendly links in new and reopened saved reels and captions.
- [x] Test both aliases, their original destinations, and the reel checks.
- [x] Add private record-or-upload founder narration, preview it, and mix it into video exports.
- [x] Add the short founder script and full Build and Bloom caption without dropping care needs or calls to action.
- [x] Restore voiceovers with saved reels and test narration limits, caption content, and the build.
- [x] Provide clear non-investment participation wording for all three portfolio projects, with Trinidad and Tobago legal review flagged.

- [x] Save reusable caption story and voiceover presets in Reel Studio; make caption story editable.
- [x] Update founder story: homemaker prayer, friends and family, remote work during global crisis, oil and gas plant engineering background.

## Open
- [x] Family reel consent default yes + names in family picker
- [x] Admin caregiver card: Screening tab
- [x] Admin card: Reels tab (caregivers and families)
- Reel Studio: generate caregiver reel from a chosen screening question set
- Answer: what happens to tavara.care if plan downgrades
- Self-serve family layer (plan first, waiting on founder answers): high-level stage guide, per-stage paid packets, pay-per-reel download, 3 tiers, revised subscriptions
- [x] Post-screening invite now says profile is visible to families (no video call)

- [done] WhatsApp number required at sign-up + dashboard banner
- Check Anthony Myers journey accuracy vs admin modal
- Report TAV journey step updates (steps/order only), then update after approval

## Focused caregiver dashboard, TAV and nudges
- [x] Use the canonical caregiver steps on the dashboard and bottom-left TAV, preserving step IDs and completion checks.
- [x] Keep Open profile optional and place day-off cover after onboarding.
- [x] Use Tavara-led caregiver-found wording only for an active coordination layer; use family-led wording otherwise.
- [x] Test the step order and support-layer nudge rules; check the public caregiver dashboard at mobile and desktop sizes.
- [ ] Verify signed-in TAV summaries and admin nudge sending. Blocked: this user-managed Supabase project does not allow a sandbox sign-in session.

## Focused family vetting
- [x] Add paid/Open profile family review of submitted screening answers and references without admin notes or screening tokens, from available caregivers, matching cards and the active care team.
- [x] Make certificates and police certificates available during vetting; hold ID until caregiver-specific ready-to-engage confirmation or active care.
- [x] Enforce document stages in both returned data and private file access; preserve screening token submissions while removing unrestricted screening access.
- [x] Pass 18 tests, including live signed-out access checks; verify desktop/mobile locked reviews and clean preview compilation.
- [ ] Verify paid-family/Open profile review, readiness confirmation, ID downloads and valid screening-link submission end-to-end. Blocked: unavailable sandbox sign-in for this user-managed Supabase project.

## Family submissions and Kyra screening follow-up
- [x] Restore clickable saved family submissions and caregiver document reviews in the family onboarding checklist without changing completed checks; include legacy police certificates.
- [x] Check all six Kyra screening links under signed-out database access and preserve saved answers; add recovery actions and provide one combined response. Her exact failing link/browser state was unavailable, so the reported failure was not reproduced.
- [x] Confirm recorded App tools payment on 1 December 2026, renewal on 1 January 2027, six active caregivers, and saved assessment/story; pass payment, document, completion and access regressions.
- [ ] Verify real signed-in family/caregiver flows. Blocked: user-managed Supabase does not provide sandbox sign-in.

## Caregiver-controlled release and family match requests
- [x] Add first-set screening disclosure explaining Tavara and paid-family review of submitted answers.
- [x] Keep screening accessible but require caregiver Open profile release for early certificate, police certificate and reference review; preserve ID readiness rules and active-team access.
- [x] Offer optional monthly Open profile during document upload with clear consent, benefits and payment steps.
- [x] Replace blank popup navigation with permission-checked document download and an in-app viewer.
- [x] Add a definite family match request visible in the existing caregiver inbox without replacing automated matches; enable scoped live request updates.
- [x] Test access boundaries and preview behaviour; record signed-in verification limits in docs/caregiver-release-verification.md.
- [ ] Verify signed-in subscription request, private-file opening and family request/acceptance end-to-end. Blocked: no sandbox sign-in for user-managed Supabase.

## Compact family support and screening nudges
- [x] Collapse Tavara support initially and match the progress-card presentation without changing step completion or access rules; payment-details links reopen it.
- [x] Group the current support plan with payment records and add space below the dashboard header.
- [x] Add a brief family-review disclosure to screening invitations, reminders and resubmission nudges.
- [x] Confirm three active automatic matches and retained matching functions; pass 20 regression tests and sample-data desktop/mobile layout checks.
- [ ] Verify real signed-in payment/support display and outgoing screening nudge. Blocked: no sandbox sign-in for user-managed Supabase. Sample-data layout checks are not authenticated verification.
- [x] Agency guide reel + Agency sign-up group and admin card (agency users land on community dashboard until an agency dashboard exists)
- [x] Answered: where Kneisha's Open profile request came from

## Caregiver contact trial
- [x] Add a one-time seven-day trial request wherever Open profile is offered, explaining contact-only access and no automatic charge.
- [x] Show pending requests in admin and permit manual approval/decline with expiry dates.
- [x] Test display approval/expiry rules, signed-out denial and unchanged private-record gates.
- [ ] Verify real signed-in caregiver request, admin approval and direct family chat on mobile/desktop. Blocked: external Supabase does not allow a sandbox sign-in session.
- [x] Let admins start a caregiver trial from Manage without a prior request; activate Kneisha's trial and confirm its dates (4 December to 11 December, 11:05 AM Trinidad time).
- [x] Add contact-only family trial requests and manual admin activation in family Manage, retaining existing private-record/payment gates.
- [x] Draft Kneisha's message after her trial activation is confirmed; not sent.
- [ ] Verify signed-in family trial request and admin-start buttons end-to-end. Blocked: external Supabase does not allow a sandbox sign-in session.

## Exact caregiver work areas
- [x] Add searchable work-area checkboxes using the same town choices as family locations, without editing protected registration pages.
- [x] Apply exact area eligibility before new match selection, preserving active care teams and other scoring.
- [x] Record Kneisha's explicit Maloney exclusion and test exact town matching and unknown-area handling.
- [x] Verify the reported pair fails server eligibility and run location/security regressions.
- [ ] Verify signed-in work-area saving and updated match cards on phone/desktop. Blocked: external Supabase cannot provide a sandbox sign-in session.

## Family care-location recommendations
- [x] Audit saved care location and hardcoded geographic recommendations.
- [x] Resolve care-recipient location first; align outlook and local-first recommendations with expandable search.
- [x] Move caregiver matches beneath payment records; preserve active teams and nationwide resources.
- [x] Test Central Trinidad, missing locations and expanded search; verify dashboard where access permits.
- [ ] Verify signed-in Freeport dashboard. Blocked: no sandbox sign-in for external Supabase.
