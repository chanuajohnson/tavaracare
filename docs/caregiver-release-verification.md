# Caregiver release and family match requests

## Access model

- Paid family access continues to show caregiver contact details and submitted screening answers.
- Early references, certificates and police certificates require the caregiver's active Open profile subscription. An inactive or pending subscription does not release them.
- Families receiving active care retain verification access to their care team without a caregiver subscription.
- Identification still requires caregiver-specific readiness confirmation or active care. Open profile alone never reveals ID during early vetting.
- Private storage uses the same release/stage rules as the review response. Hiding buttons is not the security boundary.

## Optional subscription

The document upload section now includes Open profile at $25 USD / $169 TTD monthly, with a sharing acknowledgement before the payment request. Activation remains admin-confirmed bank transfer, not an automatic card charge. It does not block uploading, screening or being considered for care.

The offer explains that reviewable qualifications and references remove an extra wait, without claiming a faster or guaranteed match. CQC guidance supports checking references and qualifications as a verification practice; this is not presented as Trinidad and Tobago law or evidence that a paid subscription guarantees results. Research reference: [CQC recruitment policy and procedures](https://www.cqc.org.uk/guidance-regulation/registration/supporting-documents-provider/document/recruitment-policy-procedures).

## Matching

A family's Request a match action creates a request in the existing caregiver request inbox. Ownership comes from the signed-in session, not a supplied family ID. A pending or accepted request is reused on repeated clicks. It does not create a care-team membership, start billing, or replace an automated assignment. Caregivers can accept or decline in their existing dashboard inbox. The requesting family's name and area are available only to the target caregiver.

## Verification limits

The sandbox cannot obtain a signed-in session for this user-managed Supabase project. Tests cover the rule logic and live signed-out API denial. Database-context probes are not authenticated browser tests. Real signed-in document downloads, subscription requests and family-to-caregiver match acceptance remain UNVERIFIED.

The migration reported 178 pre-existing security findings and no new findings. They are outside this focused change.