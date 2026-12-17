-- Proof Board challenge reviews insert ratings.mission_id with no enrollment.
-- Testing added that column later but kept the old check that only allows
-- enrollment_id or review_item_id. Paste this whole file into the testing
-- project (id starts with mwxc and ends with kiyv), click Run with nothing
-- highlighted, then the live project. Safe to re-run.

alter table public.ratings
  add column if not exists mission_id uuid references public.missions (id) on delete cascade;

alter table public.ratings
  drop constraint if exists ratings_one_target;

alter table public.ratings
  add constraint ratings_one_target check (
    (
      (enrollment_id is not null)::integer
      + (review_item_id is not null)::integer
      + (mission_id is not null)::integer
    ) = 1
  );

create unique index if not exists ratings_one_direct_review_per_mission
  on public.ratings (member_id, mission_id)
  where mission_id is not null;

notify pgrst, 'reload schema';
