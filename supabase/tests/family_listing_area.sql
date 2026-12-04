-- Read-only regression: known areas are visible before payment, not addresses.
-- Raises division-by-zero if the listing loses AM's saved town or EG's area.
SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM public.get_public_family_profiles()
  WHERE id = 'ffd31457-881e-4786-9e56-08555c2c57b4' AND location = 'Maloney'
) THEN 1 ELSE 0 END AS am_saved_town;

SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM public.get_public_family_profiles()
  WHERE id = '8f3b8faa-81af-4d0f-b911-fe97b561045c' AND location = 'Valsayn'
) THEN 1 ELSE 0 END AS eg_existing_area;

SELECT 1 / CASE WHEN (
  SELECT town FROM public.reel_town_region('Building #5, 2-3 East Maloney Gardens, D''Abadie.')
) = 'Maloney' THEN 1 ELSE 0 END AS address_returns_town_only;