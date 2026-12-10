-- Event date on a race or walk log, undo for a milestone, and undo for an
-- earlier day that was marked done by mistake.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

drop function if exists public.complete_enrollment_milestone(uuid, text);

create or replace function public.complete_enrollment_milestone(
  p_enrollment_id uuid,
  p_milestone_key text,
  p_on date default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cleaned text;
  current jsonb;
  started timestamptz;
  la_today date := (timezone('America/Los_Angeles', now()))::date;
  stamped text;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  cleaned := lower(nullif(btrim(coalesce(p_milestone_key, '')), ''));

  if cleaned is null or cleaned !~ '^[a-z0-9][a-z0-9_-]{0,62}$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Pick a milestone to mark.');
  end if;

  select coalesce(milestone_completions, '{}'::jsonb), started_at
  into current, started
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
    and status = 'active'
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not yours.');
  end if;

  if jsonb_typeof(current) <> 'object' then
    current := '{}'::jsonb;
  end if;

  if current ? cleaned then
    return jsonb_build_object('ok', true, 'milestoneCompletions', current);
  end if;

  if p_on is not null then
    if p_on > la_today + 1 then
      return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'Pick a date that is not in the future.');
    end if;

    if started is not null and p_on < (timezone('America/Los_Angeles', started))::date - 1 then
      return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'Pick a date on or after you started this challenge.');
    end if;

    stamped := to_char(p_on, 'YYYY-MM-DD');
  else
    stamped := to_char(timezone('utc', now()), 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  end if;

  current := current || jsonb_build_object(cleaned, stamped);

  update public.enrollments
  set milestone_completions = current
  where id = p_enrollment_id
    and member_id = uid;

  return jsonb_build_object('ok', true, 'milestoneCompletions', current);
end;
$$;

revoke all on function public.complete_enrollment_milestone(uuid, text, date) from public;
grant execute on function public.complete_enrollment_milestone(uuid, text, date) to authenticated;

create or replace function public.clear_enrollment_milestone(
  p_enrollment_id uuid,
  p_milestone_keys text[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  current jsonb;
  keys text[] := '{}';
  key text;
  cleaned text;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_milestone_keys is null or cardinality(p_milestone_keys) = 0 or cardinality(p_milestone_keys) > 8 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Pick a milestone to undo.');
  end if;

  foreach key in array p_milestone_keys loop
    cleaned := lower(nullif(btrim(coalesce(key, '')), ''));

    if cleaned is null or cleaned !~ '^[a-z0-9][a-z0-9_-]{0,62}$' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Pick a milestone to undo.');
    end if;

    keys := keys || cleaned;
  end loop;

  select coalesce(milestone_completions, '{}'::jsonb)
  into current
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
    and status = 'active'
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge is not yours.');
  end if;

  if jsonb_typeof(current) <> 'object' then
    current := '{}'::jsonb;
  end if;

  current := current - keys;

  update public.enrollments
  set milestone_completions = current
  where id = p_enrollment_id
    and member_id = uid;

  return jsonb_build_object('ok', true, 'milestoneCompletions', current);
end;
$$;

revoke all on function public.clear_enrollment_milestone(uuid, text[]) from public;
grant execute on function public.clear_enrollment_milestone(uuid, text[]) to authenticated;

-- Any day in the challenge, up through today, can be marked or unmarked.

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
