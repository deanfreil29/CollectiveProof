-- Let a member mark or unmark any day in an active challenge, up through today.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.
-- If you have not yet pasted 20261206203000_milestone_event_date.sql, paste that file
-- first or instead: it now includes this same mark_done function.

create or replace function public.mark_done(p_enrollment_id uuid, p_today date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission uuid;
  started timestamptz;
  span integer;
  checked integer := 0;
  existing_done boolean;
  existing_skipped boolean;
  la_today date := (timezone('America/Los_Angeles', now()))::date;
  first_day date;
  last_day date;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_today is null then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'That date does not look right.');
  end if;

  select enrollments.mission_id, enrollments.started_at, missions.duration_days
  into mission, started, span
  from public.enrollments
  join public.missions on missions.id = enrollments.mission_id
  where enrollments.id = p_enrollment_id
    and enrollments.member_id = uid
    and enrollments.status = 'active'
  for update;

  if mission is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  first_day := (timezone('America/Los_Angeles', started))::date;
  last_day := first_day + greatest(coalesce(span, 1), 1) - 1;

  if p_today > la_today + 1 or p_today < first_day - 1 or p_today > last_day + 1 then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'Pick a day in this challenge, up through today.');
  end if;

  select daily_logs.done, daily_logs.skipped
  into existing_done, existing_skipped
  from public.daily_logs
  where enrollment_id = p_enrollment_id
    and log_date = p_today;

  if existing_skipped then
    return jsonb_build_object('ok', false, 'code', 'skipped', 'message', 'That day is a skip, so it is not marked done.');
  end if;

  if existing_done then
    delete from public.daily_logs
    where enrollment_id = p_enrollment_id
      and log_date = p_today
      and done
      and not skipped;

    checked := public.challenge_checked_in_today(mission, la_today);

    return jsonb_build_object('ok', true, 'done', false, 'checkedInToday', checked);
  end if;

  insert into public.daily_logs (enrollment_id, log_date)
  values (p_enrollment_id, p_today)
  on conflict (enrollment_id, log_date) do nothing;

  checked := public.challenge_checked_in_today(mission, la_today);

  return jsonb_build_object('ok', true, 'done', true, 'checkedInToday', checked);
end;
$$;

revoke all on function public.mark_done(uuid, date) from public;
grant execute on function public.mark_done(uuid, date) to authenticated;

notify pgrst, 'reload schema';
