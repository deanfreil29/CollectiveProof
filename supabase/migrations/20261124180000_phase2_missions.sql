-- Collective Proof — Phase 2 missions
-- Run this whole file once in the Supabase SQL editor (testing first).
-- Safe to run again.
--
-- Members can see mission names and start them.
-- Instructions, how-it-works steps, science grades, study notes, cost,
-- and doctor warnings stay hidden until content_review_status is approved.

alter table public.profiles
  add column if not exists reminder_time time;

create unique index if not exists ratings_one_per_enrollment
  on public.ratings (enrollment_id)
  where enrollment_id is not null;

-- Live for browsing. Copy stays draft.
update public.missions
set status = 'live'
where type = 'science_backed'
  and status = 'draft'
  and content_review_status = 'draft';

create or replace function public.enforce_enrollment()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.role() is distinct from 'service_role' then
    new.member_id := auth.uid();
  end if;

  if tg_op = 'INSERT' then
    new.status := 'active';
    new.ended_at := null;
    new.result_tag := null;
    new.share_results := coalesce(new.share_results, false);
  end if;

  if not exists (
    select 1
    from public.missions
    where id = new.mission_id
      and status in ('live', 'unlisted')
  ) then
    raise exception 'That mission is not available.';
  end if;

  return new;
end;
$$;

create or replace function public.protect_daily_log()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  owner uuid;
  started date;
  duration integer;
  state public.enrollment_status;
begin
  if auth.uid() is null then
    raise exception 'Sign in to continue.';
  end if;

  select enrollments.member_id, enrollments.started_at::date, missions.duration_days, enrollments.status
  into owner, started, duration, state
  from public.enrollments
  join public.missions on missions.id = enrollments.mission_id
  where enrollments.id = new.enrollment_id;

  if owner is null or owner <> auth.uid() then
    raise exception 'That mission is not yours.';
  end if;

  if state <> 'active' then
    raise exception 'That mission has ended.';
  end if;

  if new.log_date < started - 1 or new.log_date > started + duration then
    raise exception 'That day is outside this mission.';
  end if;

  if new.log_date > current_date + 1 then
    raise exception 'You cannot check off a future day.';
  end if;

  new.done := true;
  return new;
end;
$$;

drop trigger if exists daily_logs_protect on public.daily_logs;
create trigger daily_logs_protect
  before insert on public.daily_logs
  for each row execute function public.protect_daily_log();

create or replace function public.condition_slugs(p_mission_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(conditions.slug order by conditions.slug), '[]'::jsonb)
  from public.mission_conditions
  join public.conditions on conditions.id = mission_conditions.condition_id
  where mission_conditions.mission_id = p_mission_id;
$$;

create or replace function public.browse_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'id', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'type', missions.type,
        'category', missions.category,
        'rows', missions.browse_rows,
        'target', missions.target_metric,
        'days', missions.duration_days,
        'difficulty', missions.difficulty,
        'conditions', public.condition_slugs(missions.id),
        'copyApproved', missions.content_review_status = 'approved'
      )
      order by missions.name
    )
    from public.missions
    where status in ('live', 'unlisted')
  ), '[]'::jsonb);
end;
$$;

create or replace function public.my_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(item order by item->>'status', item->>'startedAt' desc)
    from (
      select jsonb_build_object(
        'id', enrollments.id,
        'missionId', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'target', missions.target_metric,
        'conditions', public.condition_slugs(missions.id),
        'durationDays', missions.duration_days,
        'status', enrollments.status,
        'startedAt', enrollments.started_at,
        'endedAt', enrollments.ended_at,
        'share', enrollments.share_results,
        'resultTag', enrollments.result_tag,
        'logDates', coalesce((
          select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
          from public.daily_logs
          where daily_logs.enrollment_id = enrollments.id
        ), '[]'::jsonb),
        'checkInWeeks', coalesce((
          select jsonb_agg(check_ins.week_number order by check_ins.week_number)
          from public.check_ins
          where check_ins.enrollment_id = enrollments.id
        ), '[]'::jsonb)
      ) as item
      from public.enrollments
      join public.missions on missions.id = enrollments.mission_id
      where enrollments.member_id = uid
    ) listed
  ), '[]'::jsonb);
end;
$$;

create or replace function public.mission_detail(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission public.missions%rowtype;
  enrollment public.enrollments%rowtype;
  has_enrollment boolean := false;
  approved boolean;
  reminder time;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select * into mission
  from public.missions
  where slug = p_slug
    and status in ('live', 'unlisted');

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  approved := mission.content_review_status = 'approved';

  select reminder_time into reminder
  from public.profiles
  where id = uid;

  select * into enrollment
  from public.enrollments
  where member_id = uid
    and mission_id = mission.id
  order by (status = 'active') desc, started_at desc
  limit 1;

  has_enrollment := found;

  return jsonb_build_object(
    'ok', true,
    'reminder', to_char(reminder, 'HH24:MI'),
    'mission', jsonb_build_object(
      'id', mission.id,
      'slug', mission.slug,
      'name', mission.name,
      'type', mission.type,
      'category', mission.category,
      'target', mission.target_metric,
      'days', mission.duration_days,
      'difficulty', mission.difficulty,
      'conditions', public.condition_slugs(mission.id),
      'copyApproved', approved,
      'steps', case when approved then mission.how_it_works else '[]'::jsonb end,
      'doctorWarning', case when approved then mission.doctor_warning else null end,
      'scienceGrade', case when approved then mission.science_grade::text else null end,
      'scienceNote', case when approved then mission.science_note else null end,
      'cost', case when approved then mission.estimated_cost else null end
    ),
    'enrollment', case when has_enrollment then jsonb_build_object(
      'id', enrollment.id,
      'status', enrollment.status,
      'startedAt', enrollment.started_at,
      'endedAt', enrollment.ended_at,
      'share', enrollment.share_results,
      'resultTag', enrollment.result_tag,
      'logDates', coalesce((
        select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
        from public.daily_logs
        where daily_logs.enrollment_id = enrollment.id
      ), '[]'::jsonb),
      'checkInWeeks', coalesce((
        select jsonb_agg(check_ins.week_number order by check_ins.week_number)
        from public.check_ins
        where check_ins.enrollment_id = enrollment.id
      ), '[]'::jsonb)
    ) else null end,
    'readings', case when has_enrollment then coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'metric', readings.metric,
          'value', readings.value,
          'unit', readings.unit,
          'measuredAt', readings.measured_at,
          'enteredAt', readings.entered_at
        )
        order by readings.measured_at desc
      )
      from public.readings
      where readings.member_id = uid
        and (
          readings.enrollment_id = enrollment.id
          or (
            readings.enrollment_id is null
            and readings.measured_at >= enrollment.started_at - interval '30 days'
            and readings.measured_at <= coalesce(enrollment.ended_at, now())
          )
        )
    ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

create or replace function public.start_mission(p_mission_id uuid, p_share boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  slug text;
  new_id uuid;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select missions.slug into slug
  from public.missions
  where id = p_mission_id
    and status in ('live', 'unlisted');

  if slug is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not available.');
  end if;

  if exists (
    select 1
    from public.enrollments
    where member_id = uid
      and mission_id = p_mission_id
      and status = 'active'
  ) then
    return jsonb_build_object('ok', false, 'code', 'already_active', 'message', 'You already started this mission.');
  end if;

  insert into public.enrollments (member_id, mission_id, share_results)
  values (uid, p_mission_id, coalesce(p_share, false))
  returning id into new_id;

  return jsonb_build_object('ok', true, 'enrollmentId', new_id, 'slug', slug);
end;
$$;

create or replace function public.mark_done(p_enrollment_id uuid, p_today date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_today is null or p_today < current_date - 1 or p_today > current_date + 1 then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'That date does not look right.');
  end if;

  if not exists (
    select 1 from public.enrollments
    where id = p_enrollment_id and member_id = uid and status = 'active'
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  insert into public.daily_logs (enrollment_id, log_date)
  values (p_enrollment_id, p_today)
  on conflict (enrollment_id, log_date) do nothing;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.save_readings(
  p_enrollment_id uuid,
  p_readings jsonb,
  p_confirm_unusual boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  item jsonb;
  assessment jsonb;
  results jsonb := '[]'::jsonb;
  red_flags jsonb := '[]'::jsonb;
  flag jsonb;
  seen_metrics text[] := '{}';
  seen_codes text[] := '{}';
  has_impossible boolean := false;
  has_unusual boolean := false;
  has_sys boolean := false;
  has_dia boolean := false;
  sys_time timestamptz;
  dia_time timestamptz;
  metric text;
  unit text;
  val numeric;
  measured timestamptz;
  impossible_message text;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_enrollment_id is not null and not exists (
    select 1 from public.enrollments
    where id = p_enrollment_id and member_id = uid and status = 'active'
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  if p_readings is null or jsonb_typeof(p_readings) <> 'array' or jsonb_array_length(p_readings) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number to save.');
  end if;

  if jsonb_array_length(p_readings) > 8 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter up to 8 numbers at a time.');
  end if;

  for item in select value from jsonb_array_elements(p_readings)
  loop
    if jsonb_typeof(item) <> 'object' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end if;

    metric := item ->> 'metric';
    unit := item ->> 'unit';

    if metric is null or metric not in (
      'systolic', 'diastolic', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'weight'
    ) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That measurement is not supported.');
    end if;

    if metric = any (seen_metrics) then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter each number only once.');
    end if;

    seen_metrics := seen_metrics || metric;

    begin
      val := (item ->> 'value')::numeric;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Enter a number for each reading.');
    end;

    if item ? 'measured_at' and nullif(item ->> 'measured_at', '') is not null then
      begin
        measured := (item ->> 'measured_at')::timestamptz;
      exception
        when others then
          return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That date does not look right.');
      end;
    else
      measured := now();
    end if;

    if measured > now() + interval '5 minutes' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'A reading cannot be dated in the future.');
    end if;

    if measured < now() - interval '5 years' then
      return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'That date is too far in the past.');
    end if;

    assessment := public.assess_reading(metric, val, unit);

    if (assessment ->> 'impossible')::boolean then
      has_impossible := true;
      impossible_message := coalesce(impossible_message, assessment ->> 'impossible_message');
    end if;

    if (assessment ->> 'unusual')::boolean then
      has_unusual := true;
    end if;

    if metric = 'systolic' then
      has_sys := true;
      sys_time := measured;
    elsif metric = 'diastolic' then
      has_dia := true;
      dia_time := measured;
    end if;

    results := results || jsonb_build_array(
      assessment || jsonb_build_object(
        'metric', metric,
        'value', val,
        'unit', unit,
        'measured_at', measured
      )
    );

    for flag in select value from jsonb_array_elements(coalesce(assessment -> 'red_flags', '[]'::jsonb))
    loop
      if not ((flag ->> 'code') = any (seen_codes)) then
        seen_codes := seen_codes || (flag ->> 'code');
        red_flags := red_flags || jsonb_build_array(flag);
      end if;
    end loop;
  end loop;

  if has_sys <> has_dia then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid_readings',
      'message', 'Enter both the top and bottom blood pressure numbers.'
    );
  end if;

  if has_sys and has_dia and abs(extract(epoch from (sys_time - dia_time))) > 120 then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid_readings',
      'message', 'Enter the top and bottom numbers from the same reading.'
    );
  end if;

  if has_impossible then
    return jsonb_build_object(
      'ok', false,
      'code', 'impossible',
      'message', coalesce(impossible_message, 'That number does not look possible.'),
      'results', results
    );
  end if;

  if has_unusual and not coalesce(p_confirm_unusual, false) then
    return jsonb_build_object(
      'ok', false,
      'code', 'needs_confirmation',
      'message', 'Are you sure?',
      'results', results
    );
  end if;

  insert into public.readings (member_id, enrollment_id, metric, metric_label, value, unit, measured_at, entered_at)
  select
    uid,
    p_enrollment_id,
    (reading ->> 'metric')::public.metric_type,
    null,
    (reading ->> 'value')::numeric,
    (reading ->> 'unit')::public.reading_unit,
    (reading ->> 'measured_at')::timestamptz,
    now()
  from jsonb_array_elements(results) as reading;

  return jsonb_build_object('ok', true, 'red_flags', red_flags);
end;
$$;

create or replace function public.save_check_in(
  p_enrollment_id uuid,
  p_today date,
  p_week integer,
  p_difficulty integer,
  p_readings jsonb,
  p_confirm_unusual boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  started date;
  next_week integer;
  saved jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_today is null or p_today < current_date - 1 or p_today > current_date + 1 then
    return jsonb_build_object('ok', false, 'code', 'bad_date', 'message', 'That date does not look right.');
  end if;

  if p_difficulty is null or p_difficulty < 1 or p_difficulty > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose how hard this week was, from 1 to 5.');
  end if;

  select enrollments.started_at::date
  into started
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
    and status = 'active';

  if started is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  select coalesce(max(week_number), 0) + 1
  into next_week
  from public.check_ins
  where enrollment_id = p_enrollment_id;

  if p_week is distinct from next_week then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Save the next check-in first.');
  end if;

  if p_today < (started - 1) + (p_week * 7) then
    return jsonb_build_object('ok', false, 'code', 'early', 'message', 'This check-in is not due yet.');
  end if;

  if p_readings is not null and jsonb_typeof(p_readings) = 'array' and jsonb_array_length(p_readings) > 0 then
    saved := public.save_readings(p_enrollment_id, p_readings, p_confirm_unusual);
    if coalesce((saved ->> 'ok')::boolean, false) is not true then
      return saved;
    end if;
  else
    saved := jsonb_build_object('red_flags', '[]'::jsonb);
  end if;

  insert into public.check_ins (enrollment_id, week_number, difficulty)
  values (p_enrollment_id, p_week, p_difficulty);

  return jsonb_build_object('ok', true, 'red_flags', coalesce(saved -> 'red_flags', '[]'::jsonb));
end;
$$;

create or replace function public.finish_mission(
  p_enrollment_id uuid,
  p_outcome text,
  p_stars integer,
  p_review text,
  p_stopped_reason text,
  p_medication_changed boolean,
  p_effects jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  enrollment public.enrollments%rowtype;
  review text;
  reason text;
  effect jsonb;
  effect_name text;
  rating_id uuid;
  tag public.result_tag;
  has_other boolean := false;
  has_none boolean := false;
  verified boolean;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_outcome not in ('completed', 'ended_early') then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose whether you finished or stopped early.');
  end if;

  if p_stars is null or p_stars < 1 or p_stars > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a star rating from 1 to 5.');
  end if;

  if p_medication_changed is null then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a medicine.');
  end if;

  review := nullif(btrim(coalesce(p_review, '')), '');
  if review is not null and char_length(review) > 2000 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep the review under 2,000 characters.');
  end if;

  reason := nullif(btrim(coalesce(p_stopped_reason, '')), '');
  if p_outcome = 'ended_early' and (reason is null or char_length(reason) > 500) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say what stopped you, in a short note.');
  end if;

  if p_outcome = 'completed' then
    reason := null;
  end if;

  if p_effects is null or jsonb_typeof(p_effects) <> 'array' or jsonb_array_length(p_effects) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or describe what you noticed.');
  end if;

  if jsonb_array_length(p_effects) > 6 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose up to 6 side effects.');
  end if;

  for effect in select value from jsonb_array_elements(p_effects)
  loop
    effect_name := nullif(btrim(coalesce(effect ->> 'effect', '')), '');
    if effect_name is null or char_length(effect_name) > 80 then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Keep each side effect short.');
    end if;
    if lower(effect_name) = 'none' then
      has_none := true;
    else
      has_other := true;
    end if;
  end loop;

  if has_none and has_other then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose None or list what you noticed, not both.');
  end if;

  select * into enrollment
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
  for update;

  if not found or enrollment.status <> 'active' then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That mission is not active.');
  end if;

  if exists (
    select 1
    from public.enrollments other
    where other.member_id = uid
      and other.id <> enrollment.id
      and other.started_at < now()
      and coalesce(other.ended_at, now()) > enrollment.started_at
  ) then
    tag := 'combo';
  else
    tag := 'clean';
  end if;

  verified := exists (
    select 1
    from public.readings
    where member_id = uid
      and measured_at >= enrollment.started_at - interval '30 days'
      and measured_at <= now()
  );

  insert into public.ratings (
    member_id,
    enrollment_id,
    stars,
    review_text,
    verified_numbers,
    stopped_reason,
    medication_changed
  )
  values (uid, enrollment.id, p_stars, review, verified, reason, p_medication_changed)
  returning id into rating_id;

  insert into public.side_effects (rating_id, effect, stopped_because_of_it)
  select
    rating_id,
    btrim(effect ->> 'effect'),
    coalesce((effect ->> 'stopped')::boolean, false) and lower(btrim(effect ->> 'effect')) <> 'none'
  from jsonb_array_elements(p_effects) as effect;

  update public.enrollments
  set
    status = p_outcome::public.enrollment_status,
    ended_at = now(),
    result_tag = tag
  where id = enrollment.id;

  update public.enrollments other
  set result_tag = 'combo'
  where other.member_id = uid
    and other.id <> enrollment.id
    and other.result_tag = 'clean'
    and other.started_at < now()
    and coalesce(other.ended_at, now()) > enrollment.started_at;

  return jsonb_build_object('ok', true, 'resultTag', tag);
end;
$$;

create or replace function public.set_reminder(p_time text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cleaned text := nullif(btrim(coalesce(p_time, '')), '');
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if cleaned is null then
    update public.profiles set reminder_time = null where id = uid;
    return jsonb_build_object('ok', true, 'reminder', null);
  end if;

  if cleaned !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a time like 7:30.');
  end if;

  update public.profiles
  set reminder_time = cleaned::time
  where id = uid;

  return jsonb_build_object('ok', true, 'reminder', cleaned);
end;
$$;

revoke insert, update, delete on table public.enrollments from authenticated;
revoke insert, update, delete on table public.daily_logs from authenticated;
revoke insert, update, delete on table public.check_ins from authenticated;
revoke insert, update, delete on table public.ratings from authenticated;
revoke insert, update, delete on table public.side_effects from authenticated;

revoke all on function public.condition_slugs(uuid) from public;
revoke all on function public.browse_missions() from public;
revoke all on function public.my_missions() from public;
revoke all on function public.mission_detail(text) from public;
revoke all on function public.start_mission(uuid, boolean) from public;
revoke all on function public.mark_done(uuid, date) from public;
revoke all on function public.save_readings(uuid, jsonb, boolean) from public;
revoke all on function public.save_check_in(uuid, date, integer, integer, jsonb, boolean) from public;
revoke all on function public.finish_mission(uuid, text, integer, text, text, boolean, jsonb) from public;
revoke all on function public.set_reminder(text) from public;
revoke all on function public.protect_daily_log() from public;

grant execute on function public.browse_missions() to authenticated;
grant execute on function public.my_missions() to authenticated;
grant execute on function public.mission_detail(text) to authenticated;
grant execute on function public.start_mission(uuid, boolean) to authenticated;
grant execute on function public.mark_done(uuid, date) to authenticated;
grant execute on function public.save_readings(uuid, jsonb, boolean) to authenticated;
grant execute on function public.save_check_in(uuid, date, integer, integer, jsonb, boolean) to authenticated;
grant execute on function public.finish_mission(uuid, text, integer, text, text, boolean, jsonb) to authenticated;
grant execute on function public.set_reminder(text) to authenticated;
grant execute on function public.protect_daily_log() to authenticated, service_role;

notify pgrst, 'reload schema';
