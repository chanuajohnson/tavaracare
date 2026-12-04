-- Read-only exact-town and live reported-pair regression checks.
SELECT 1 / CASE WHEN public.work_area_allowed('arima',ARRAY['arima'],'{}')
 AND NOT public.work_area_allowed('maloney',ARRAY['arima'],'{}')
 AND NOT public.work_area_allowed('maloney',NULL,ARRAY['maloney'])
 AND NOT public.work_area_allowed('maloney',ARRAY['maloney'],ARRAY['maloney'])
 AND NOT public.work_area_allowed(NULL,ARRAY['arima'],'{}')
 AND NOT public.work_area_allowed('east_west_corridor',ARRAY['arima'],'{}')
THEN 1 ELSE 0 END AS exact_town_rules;

SELECT 1 / CASE WHEN public.calculate_unified_match_score(
 'ffd31457-881e-4786-9e56-08555c2c57b4','ae12a538-e010-4374-be19-ab59346d3916'
)->>'eligible'='false' THEN 1 ELSE 0 END AS kneisha_maloney_excluded;