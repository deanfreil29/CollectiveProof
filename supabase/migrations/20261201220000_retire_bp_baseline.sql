-- 7-Day BP Baseline records measurements. It is not a challenge.
-- Hide it from the catalog. Safe to re-run.

update public.missions
set status = 'hidden'
where slug = '7-day-bp-baseline'
  and status in ('live', 'unlisted', 'draft');
