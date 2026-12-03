-- List Build a DASH Plate. Copy stays in review.
-- Safe to re-run.

update public.missions
set status = 'live'
where slug = 'build-a-dash-plate'
  and status = 'draft';
