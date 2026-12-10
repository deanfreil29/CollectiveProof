-- A skipped challenge day can be unmarked, including a day that is not today.
-- A new skip can be any day in the challenge, up through today, and still counts toward the 3-skip limit.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

create or replace function public.mark_skip(p_enrollment_id uuid, p_today date)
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
  existing_done boolean;
  existing_skipped boolean;
  used integer := 0;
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
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not active.');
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
    delete from public.daily_logs
    where enrollment_id = p_enrollment_id
      and log_date = p_today
      and skipped
      and not done;

    select count(*)::integer into used
    from public.daily_logs
    where enrollment_id = p_enrollment_id
      and skipped;

    return jsonb_build_object(
      'ok', true,
      'skipped', false,
      'skipsUsed', used,
      'skipsLeft', greatest(0, 3 - used)
    );
  end if;

  if existing_done then
    return jsonb_build_object('ok', false, 'code', 'already_done', 'message', 'That day is already checked in as done.');
  end if;

  select count(*)::integer into used
  from public.daily_logs
  where enrollment_id = p_enrollment_id
    and skipped;

  if used >= 3 then
    return jsonb_build_object('ok', false, 'code', 'no_skips', 'message', 'No skips left.', 'skipsUsed', used, 'skipsLeft', 0);
  end if;

  insert into public.daily_logs (enrollment_id, log_date, done, skipped)
  values (p_enrollment_id, p_today, false, true);

  used := used + 1;

  return jsonb_build_object(
    'ok', true,
    'skipped', true,
    'skipsUsed', used,
    'skipsLeft', greatest(0, 3 - used)
  );
end;
$$;

revoke all on function public.mark_skip(uuid, date) from public;
grant execute on function public.mark_skip(uuid, date) to authenticated;

notify pgrst, 'reload schema';
