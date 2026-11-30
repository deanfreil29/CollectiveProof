-- One logged number can belong to every active challenge it applies to.
-- The reading is stored once. Challenge links live in reading_enrollments.
-- Older rows stay link_mode 'window' and keep the previous behavior.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- Click Run with nothing highlighted.

alter table public.readings
  add column if not exists link_mode text;

update public.readings
set link_mode = 'window'
where link_mode is null;

alter table public.readings
  alter column link_mode set default 'window';

alter table public.readings
  alter column link_mode set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'readings_link_mode_check'
      and conrelid = 'public.readings'::regclass
  ) then
    alter table public.readings
      add constraint readings_link_mode_check
      check (link_mode in ('window', 'selected'));
  end if;
end $$;

create table if not exists public.reading_enrollments (
  reading_id uuid not null references public.readings (id) on delete cascade,
  enrollment_id uuid not null references public.enrollments (id) on delete cascade,
  primary key (reading_id, enrollment_id)
);

create index if not exists reading_enrollments_enrollment_idx
  on public.reading_enrollments (enrollment_id);

comment on table public.reading_enrollments is
  'Which active challenges a selected reading belongs to. Written only by save_shared_readings.';

alter table public.reading_enrollments enable row level security;

drop policy if exists reading_enrollments_select_own on public.reading_enrollments;

create policy reading_enrollments_select_own on public.reading_enrollments
  for select using (
    exists (
      select 1
      from public.readings
      where readings.id = reading_enrollments.reading_id
        and readings.member_id = auth.uid()
    )
  );

revoke all on table public.reading_enrollments from public, anon, authenticated;
grant select on table public.reading_enrollments to authenticated;

create or replace function public.save_shared_readings(
  p_enrollment_ids uuid[],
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
  saved jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if coalesce(array_length(p_enrollment_ids, 1), 0) > 24 then
    return jsonb_build_object('ok', false, 'code', 'invalid_readings', 'message', 'Choose fewer challenges.');
  end if;

  saved := public.save_readings(null, p_readings, p_confirm_unusual);

  if coalesce((saved ->> 'ok')::boolean, false) is not true then
    return saved;
  end if;

  update public.readings
  set link_mode = 'selected'
  where readings.member_id = uid
    and readings.enrollment_id is null
    and readings.link_mode = 'window'
    and readings.entered_at = now();

  insert into public.reading_enrollments (reading_id, enrollment_id)
  select readings.id, enrollments.id
  from public.readings
  join public.enrollments
    on enrollments.member_id = uid
   and enrollments.status = 'active'
   and enrollments.id = any (coalesce(p_enrollment_ids, '{}'::uuid[]))
  join public.missions on missions.id = enrollments.mission_id
  where readings.member_id = uid
    and readings.enrollment_id is null
    and readings.link_mode = 'selected'
    and readings.entered_at = now()
    and (
      (readings.metric in ('systolic', 'diastolic') and missions.target_metric = 'blood_pressure')
      or readings.metric::text = missions.target_metric
    )
  on conflict do nothing;

  return saved;
end;
$$;

revoke all on function public.save_shared_readings(uuid[], jsonb, boolean) from public;
grant execute on function public.save_shared_readings(uuid[], jsonb, boolean) to authenticated;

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
  show_note boolean;
  reminder time;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select * into mission
  from public.missions
  where slug = p_slug
    and (
      status in ('live', 'unlisted')
      or proposer_id = uid
      or public.is_moderator()
      or exists (
        select 1
        from public.enrollments
        where enrollments.member_id = uid
          and enrollments.mission_id = missions.id
      )
    );

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  approved := mission.content_review_status = 'approved';
  show_note := mission.grade_public
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%';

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
      'status', mission.status,
      'steps', case
        when mission.type = 'community' then mission.how_it_works
        when approved then mission.how_it_works
        else '[]'::jsonb
      end,
      'doctorWarning', case when approved then mission.doctor_warning else null end,
      'scienceGrade', case
        when mission.grade_public then mission.science_grade::text
        when approved then mission.science_grade::text
        else null
      end,
      'scienceNote', case
        when show_note then mission.science_note
        when approved then mission.science_note
        else null
      end,
      'cost', case when approved then mission.estimated_cost else null end,
      'proposer', case
        when mission.type = 'community' then (
          select profiles.username from public.profiles where profiles.id = mission.proposer_id
        )
        else null
      end,
      'amount', case when mission.type = 'community' then mission.amount_note else null end,
      'ideaSource', case when mission.type = 'community' then mission.idea_source else null end,
      'memberCount', (
        select count(distinct enrollments.member_id)::integer
        from public.enrollments
        where enrollments.mission_id = mission.id
      ),
      'flaggedByMe', exists (
        select 1
        from public.flags
        where flags.member_id = uid
          and flags.target_type = 'mission'
          and flags.target_id = mission.id
      )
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
          or exists (
            select 1
            from public.reading_enrollments linked
            where linked.reading_id = readings.id
              and linked.enrollment_id = enrollment.id
          )
          or (
            readings.enrollment_id is null
            and readings.link_mode = 'window'
            and readings.measured_at >= enrollment.started_at - interval '30 days'
            and readings.measured_at <= coalesce(enrollment.ended_at, now())
          )
        )
    ), '[]'::jsonb) else '[]'::jsonb end
  );
end;
$$;

create or replace function public.pooled_change(p_enrollment_id uuid)
returns table (pct numeric, absolute numeric, diastolic_absolute numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  en public.enrollments%rowtype;
  target text;
  n_start_sys integer;
  n_end_sys integer;
  n_start_dia integer;
  n_end_dia integer;
  start_sys numeric;
  end_sys numeric;
  start_dia numeric;
  end_dia numeric;
  baseline_at timestamptz;
  start_lipid numeric;
  end_lipid numeric;
begin
  select * into en from public.enrollments where id = p_enrollment_id;

  if not found
    or en.share_results is not true
    or en.status not in ('completed', 'ended_early')
    or en.ended_at is null
    or en.result_tag is null
  then
    return;
  end if;

  if not exists (
    select 1
    from public.ratings
    where enrollment_id = en.id
      and hidden is not true
      and medication_changed is false
  ) then
    return;
  end if;

  select missions.target_metric into target
  from public.missions
  where missions.id = en.mission_id;

  if target = 'blood_pressure' then
    if en.ended_at < en.started_at + interval '14 days' then
      return;
    end if;

    select count(*)::integer, avg(readings.value)
    into n_start_sys, start_sys
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'systolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.started_at - interval '7 days'
      and readings.measured_at < en.started_at + interval '7 days'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    select count(*)::integer, avg(readings.value)
    into n_end_sys, end_sys
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'systolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.ended_at - interval '7 days'
      and readings.measured_at <= en.ended_at + interval '12 hours'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    select count(*)::integer, avg(readings.value)
    into n_start_dia, start_dia
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'diastolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.started_at - interval '7 days'
      and readings.measured_at < en.started_at + interval '7 days'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    select count(*)::integer, avg(readings.value)
    into n_end_dia, end_dia
    from public.readings
    where readings.member_id = en.member_id
      and readings.metric = 'diastolic'
      and readings.unit = 'mmhg'
      and readings.measured_at >= en.ended_at - interval '7 days'
      and readings.measured_at <= en.ended_at + interval '12 hours'
      and (
        readings.link_mode = 'window'
        or readings.enrollment_id = en.id
        or exists (
          select 1
          from public.reading_enrollments linked
          where linked.reading_id = readings.id
            and linked.enrollment_id = en.id
        )
      );

    if n_start_sys < 2 or n_end_sys < 2 or n_start_dia < 2 or n_end_dia < 2 then
      return;
    end if;

    if start_sys is null or start_sys <= 0 or end_sys is null or start_dia is null or end_dia is null then
      return;
    end if;

    pct := round(((end_sys - start_sys) / start_sys) * 100, 1);
    absolute := round(end_sys - start_sys, 1);
    diastolic_absolute := round(end_dia - start_dia, 1);
    return next;
    return;
  end if;

  if target not in ('ldl', 'hdl', 'triglycerides', 'total_cholesterol') then
    return;
  end if;

  select readings.measured_at, public.canonical_reading(target, readings.value, readings.unit::text)
  into baseline_at, start_lipid
  from public.readings
  where readings.member_id = en.member_id
    and readings.metric::text = target
    and readings.measured_at >= en.started_at - interval '30 days'
    and readings.measured_at <= en.started_at + interval '1 day'
    and public.canonical_reading(target, readings.value, readings.unit::text) is not null
    and (
      readings.link_mode = 'window'
      or readings.enrollment_id = en.id
      or exists (
        select 1
        from public.reading_enrollments linked
        where linked.reading_id = readings.id
          and linked.enrollment_id = en.id
      )
    )
  order by abs(extract(epoch from (readings.measured_at - en.started_at)))
  limit 1;

  if baseline_at is null or start_lipid is null or start_lipid <= 0 then
    return;
  end if;

  select public.canonical_reading(target, readings.value, readings.unit::text)
  into end_lipid
  from public.readings
  where readings.member_id = en.member_id
    and readings.metric::text = target
    and readings.measured_at >= en.started_at + interval '28 days'
    and readings.measured_at > baseline_at
    and readings.measured_at <= en.ended_at + interval '30 days'
    and public.canonical_reading(target, readings.value, readings.unit::text) is not null
    and (
      readings.link_mode = 'window'
      or readings.enrollment_id = en.id
      or exists (
        select 1
        from public.reading_enrollments linked
        where linked.reading_id = readings.id
          and linked.enrollment_id = en.id
      )
    )
  order by readings.measured_at desc
  limit 1;

  if end_lipid is null then
    return;
  end if;

  pct := round(((end_lipid - start_lipid) / start_lipid) * 100, 1);
  absolute := round(end_lipid - start_lipid, 1);
  diastolic_absolute := null;
  return next;
end;
$$;

notify pgrst, 'reload schema';
