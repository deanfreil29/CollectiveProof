-- List Try the Portfolio Diet. Copy stays in review.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted, then the live project. Safe to re-run.

update public.missions
set status = 'live'
where slug = 'try-the-portfolio-diet'
  and status = 'draft';

insert into public.mission_conditions (mission_id, condition_id)
select missions.id, conditions.id
from public.missions
join public.conditions on conditions.slug = 'cholesterol'
where missions.slug = 'try-the-portfolio-diet'
  and not exists (
    select 1
    from public.mission_conditions existing
    where existing.mission_id = missions.id
      and existing.condition_id = conditions.id
  );
