-- Calendar-quarter seasons.
--
-- Dates are America/Los_Angeles calendar dates. January 1 is the date 2027-01-01,
-- not a UTC instant. The day used for "today" is timezone('America/Los_Angeles', now())::date.
--
-- Winter is Jan 1 through Mar 31, Spring Apr 1 through Jun 30, Summer Jul 1 through Sep 30,
-- and Fall Oct 1 through Dec 31. The name and slug use the year of the start date:
-- Winter 2027 is winter-2027 and starts 2027-01-01.
--
-- Enrollment opens 28 days before starts_on and closes on starts_on (registration_opens
-- is starts_on - 28, and season_phase_on treats starts_on as active). Winter 2027 opens
-- enrollment on 2026-12-04.
--
-- The LDL finish window follows seasons-spec-v1 section 1 (the last 2 weeks of the season
-- plus 2 weeks after, official results the next day), anchored on the quarter end.
-- Last 14 days start on ends_on - 13. The window ends on ends_on + 14. Official results
-- are the day after that. Winter 2027 ends 2027-03-31, so the finish window is
-- 2027-03-18 through 2027-04-14 and official results are 2027-04-15.
-- The earlier illustration that started Winter 2027 on 2027-01-04 is not used here.
-- The quarter bounds and the 28-day enrollment lead win.
--
-- A run inserts the quarter that contains today and the next quarter. It also inserts
-- the quarter after that when its enrollment is already open or opens within 28 days.
-- With a 28-day lead, that third quarter is not due during the current quarter, so a
-- normal run adds the current quarter and the next one. Season screens call
-- ensure_calendar_seasons again, which adds the new current and next quarters later.
-- There is no pg_cron job.
--
-- Re-run: INSERT ... ON CONFLICT (slug) DO NOTHING. A season that already exists is
-- left as saved, including dates an admin changed. This file does not write
-- season_config. It does not delete seasons. It does not touch event_sources,
-- RunSignup, or Eventbrite.
--
-- Paste the WHOLE file into the testing project (id starts with mwxc and ends with kiyv)
-- after 20261127170000_seasons_s1.sql. If the editor shows [1 line collapsed], click the
-- arrow beside the line numbers so the script opens. Click Run with nothing highlighted.

do $$
begin
  if to_regclass('public.seasons') is null or to_regtype('public.season_phase') is null then
    raise exception 'Paste cp-app/supabase/migrations/20261127170000_seasons_s1.sql first, then run this file again.';
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'seasons_slug_key'
      and conrelid = 'public.seasons'::regclass
  ) then
    raise exception 'seasons.slug needs its unique constraint. Re-run 20261127170000_seasons_s1.sql, then this file.';
  end if;
end $$;

create or replace function public.season_phase_on(
  p_registration_opens date,
  p_starts_on date,
  p_ends_on date,
  p_official_results_on date,
  p_today date default (timezone('America/Los_Angeles', now()))::date
)
returns public.season_phase
language sql
stable
set search_path = public
as $fn$
  select case
    when p_today < p_registration_opens then 'upcoming'
    when p_today < p_starts_on then 'registration'
    when p_today <= p_ends_on then 'active'
    when p_official_results_on is null or p_today < p_official_results_on then 'finishing'
    else 'final'
  end::public.season_phase
$fn$;

comment on function public.season_phase_on(date, date, date, date, date) is
  'upcoming, registration, active, finishing, or final. The default day is the America/Los_Angeles calendar date.';

create or replace function public.ensure_calendar_seasons()
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  today date := (timezone('America/Los_Angeles', now()))::date;
  current_start date := date_trunc('quarter', today::timestamp)::date;
  next_start date := (current_start + interval '3 months')::date;
  following_start date := (next_start + interval '3 months')::date;
  starts date[] := array[current_start, next_start];
  start_on date;
  season_year integer;
  season_word text;
  v_ends date;
begin
  if (following_start - 28) <= (today + 28) then
    starts := starts || following_start;
  end if;

  foreach start_on in array starts
  loop
    season_year := extract(year from start_on)::integer;
    season_word := case extract(month from start_on)::integer
      when 1 then 'Winter'
      when 4 then 'Spring'
      when 7 then 'Summer'
      when 10 then 'Fall'
      else null
    end;

    if season_word is null then
      continue;
    end if;

    v_ends := (start_on + interval '3 months' - interval '1 day')::date;

    insert into public.seasons (
      slug,
      name,
      registration_opens,
      starts_on,
      ends_on,
      ldl_finish_window_start,
      ldl_finish_window_end,
      official_results_on
    )
    values (
      lower(season_word) || '-' || season_year::text,
      season_word || ' ' || season_year::text,
      start_on - 28,
      start_on,
      v_ends,
      v_ends - 13,
      v_ends + 14,
      v_ends + 15
    )
    on conflict (slug) do nothing;
  end loop;

  return jsonb_build_object('ok', true);
end;
$fn$;

comment on function public.ensure_calendar_seasons() is
  'Inserts the current calendar quarter and the next one when those slugs are missing. Does not update saved seasons or season_config.';

comment on table public.seasons is
  'Calendar-quarter seasons, plus any season added by hand. A re-run of the calendar seed does not rewrite saved dates.';

revoke all on function public.ensure_calendar_seasons() from public, anon, authenticated;
grant execute on function public.ensure_calendar_seasons() to authenticated, service_role;

select public.ensure_calendar_seasons();

notify pgrst, 'reload schema';
