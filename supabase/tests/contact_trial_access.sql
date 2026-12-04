-- Read-only regression: trial records are visible only through authenticated RLS;
-- caregivers cannot edit or self-approve, and the trial is not a document gate.
SELECT 1 / CASE WHEN has_table_privilege('authenticated','public.caregiver_contact_trials','SELECT')
  AND NOT has_table_privilege('authenticated','public.caregiver_contact_trials','UPDATE')
  AND NOT has_table_privilege('authenticated','public.caregiver_contact_trials','INSERT')
  AND NOT has_table_privilege('anon','public.caregiver_contact_trials','SELECT')
  AND NOT has_function_privilege('anon','public.request_my_contact_trial()','EXECUTE')
  AND NOT has_function_privilege('anon','public.review_contact_trial(uuid,boolean)','EXECUTE')
THEN 1 ELSE 0 END AS trial_permissions;

SELECT 1 / CASE WHEN has_table_privilege('authenticated','public.family_contact_trials','SELECT')
  AND NOT has_table_privilege('authenticated','public.family_contact_trials','UPDATE')
  AND NOT has_table_privilege('authenticated','public.family_contact_trials','INSERT')
  AND NOT has_table_privilege('anon','public.family_contact_trials','SELECT')
  AND NOT has_function_privilege('anon','public.admin_start_contact_trial(uuid,text)','EXECUTE')
THEN 1 ELSE 0 END AS family_trial_permissions;

SELECT 1 / CASE WHEN NOT EXISTS (
  SELECT 1 FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
  WHERE ((n.nspname='public' AND p.proname='get_caregiver_vetting_details')
    OR (n.nspname='app_vetting_private' AND p.proname IN ('family_can_view_caregiver_document','caregiver_materials_released')))
    AND (position('caregiver_contact_trials' IN pg_get_functiondef(p.oid)) > 0
      OR position('family_contact_trials' IN pg_get_functiondef(p.oid)) > 0)
) THEN 1 ELSE 0 END AS trial_does_not_release_records;