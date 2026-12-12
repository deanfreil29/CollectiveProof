create table if not exists public.challenge_plan_answers (
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_slug text not null,
  prompt_key text not null,
  value text not null default '' check (char_length(value) <= 60),
  hidden boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, challenge_slug, prompt_key)
);

comment on table public.challenge_plan_answers is
  'Private fill-in-the-blank plan answers. Never include in Proof Board or pooled stats.';

alter table public.challenge_plan_answers enable row level security;

drop policy if exists "own rows select" on public.challenge_plan_answers;
create policy "own rows select" on public.challenge_plan_answers
  for select using (auth.uid() = user_id);

drop policy if exists "own rows insert" on public.challenge_plan_answers;
create policy "own rows insert" on public.challenge_plan_answers
  for insert with check (auth.uid() = user_id);

drop policy if exists "own rows update" on public.challenge_plan_answers;
create policy "own rows update" on public.challenge_plan_answers
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own rows delete" on public.challenge_plan_answers;
create policy "own rows delete" on public.challenge_plan_answers
  for delete using (auth.uid() = user_id);

revoke all on table public.challenge_plan_answers from public, anon;
grant select, insert, update, delete on table public.challenge_plan_answers to authenticated;

create or replace function public.own_plan_answers(p_uid uuid, p_slug text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select jsonb_agg(
      jsonb_build_object(
        'key', challenge_plan_answers.prompt_key,
        'value', challenge_plan_answers.value,
        'hidden', challenge_plan_answers.hidden
      )
      order by challenge_plan_answers.prompt_key
    )
    from public.challenge_plan_answers
    where challenge_plan_answers.user_id = p_uid
      and challenge_plan_answers.challenge_slug = p_slug
  ), '[]'::jsonb);
$$;

revoke all on function public.own_plan_answers(uuid, text) from public, anon, authenticated;

create or replace function public.save_challenge_plan_answer(
  p_slug text,
  p_key text,
  p_value text,
  p_hidden boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_slug text := nullif(btrim(coalesce(p_slug, '')), '');
  v_key text := nullif(btrim(coalesce(p_key, '')), '');
  v_value text := btrim(coalesce(p_value, ''));
  v_mission_id uuid;
begin
  if v_uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if v_slug is null or v_key is null or v_key !~ '^[a-z0-9_]{1,40}$' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'That plan line could not be saved.');
  end if;

  if char_length(v_value) > 60 then
    return jsonb_build_object('ok', false, 'code', 'too_long', 'message', 'Keep that line under 60 characters.');
  end if;

  select missions.id into v_mission_id
  from public.missions
  where missions.slug = v_slug
    and (
      missions.status in ('live', 'unlisted')
      or missions.proposer_id = v_uid
      or public.is_moderator()
      or exists (
        select 1
        from public.enrollments
        where enrollments.member_id = v_uid
          and enrollments.mission_id = missions.id
      )
    );

  if v_mission_id is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge was not found.');
  end if;

  insert into public.challenge_plan_answers (user_id, challenge_slug, prompt_key, value, hidden, updated_at)
  values (v_uid, v_slug, v_key, v_value, coalesce(p_hidden, false), now())
  on conflict (user_id, challenge_slug, prompt_key)
  do update set
    value = excluded.value,
    hidden = excluded.hidden,
    updated_at = now();

  return jsonb_build_object(
    'ok', true,
    'planAnswers', public.own_plan_answers(v_uid, v_slug)
  );
end;
$$;

create or replace function public.restore_challenge_plan_prompts(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_slug text := nullif(btrim(coalesce(p_slug, '')), '');
begin
  if v_uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if v_slug is null then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'That challenge was not found.');
  end if;

  update public.challenge_plan_answers
  set hidden = false, updated_at = now()
  where user_id = v_uid
    and challenge_slug = v_slug
    and hidden;

  return jsonb_build_object(
    'ok', true,
    'planAnswers', public.own_plan_answers(v_uid, v_slug)
  );
end;
$$;

revoke all on function public.save_challenge_plan_answer(text, text, text, boolean) from public, anon;
revoke all on function public.restore_challenge_plan_prompts(text) from public, anon;
grant execute on function public.save_challenge_plan_answer(text, text, text, boolean) to authenticated;
grant execute on function public.restore_challenge_plan_prompts(text) to authenticated;

create or replace function public.my_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  today date := (timezone('America/Los_Angeles', now()))::date;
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
        'type', missions.type,
        'status', enrollments.status,
        'startedAt', enrollments.started_at,
        'endedAt', enrollments.ended_at,
        'share', enrollments.share_results,
        'resultTag', enrollments.result_tag,
        'privatePlan', enrollments.private_plan,
        'milestoneCompletions', coalesce(enrollments.milestone_completions, '{}'::jsonb),
        'planAnswers', public.own_plan_answers(uid, missions.slug),
        'logDates', coalesce((
          select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
          from public.daily_logs
          where daily_logs.enrollment_id = enrollments.id
            and not daily_logs.skipped
        ), '[]'::jsonb),
        'skipDates', coalesce((
          select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
          from public.daily_logs
          where daily_logs.enrollment_id = enrollments.id
            and daily_logs.skipped
        ), '[]'::jsonb),
        'checkInWeeks', coalesce((
          select jsonb_agg(check_ins.week_number order by check_ins.week_number)
          from public.check_ins
          where check_ins.enrollment_id = enrollments.id
        ), '[]'::jsonb),
        'withYou', public.challenge_with_you(missions.id),
        'checkedInToday', public.challenge_checked_in_today(missions.id, today)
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
  show_note boolean;
  reminder time;
begin
  if uid is not null and not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  select * into mission
  from public.missions
  where slug = p_slug
    and (
      status in ('live', 'unlisted')
      or (uid is not null and proposer_id = uid)
      or public.is_moderator()
      or (
        uid is not null
        and exists (
          select 1
          from public.enrollments
          where enrollments.member_id = uid
            and enrollments.mission_id = missions.id
        )
      )
    );

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  approved := mission.content_review_status = 'approved';
  show_note := mission.grade_public
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%';

  if uid is not null then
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
  end if;

  return jsonb_build_object(
    'ok', true,
    'reminder', to_char(reminder, 'HH24:MI'),
    'planAnswers', case when uid is null then '[]'::jsonb else public.own_plan_answers(uid, mission.slug) end,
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
      'instructions', case
        when mission.instructions ilike 'DRAFT, needs review.%' then null
        when mission.instructions ilike '%placeholder%' then null
        when approved or public.is_moderator() then mission.instructions
        else null
      end,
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
      'flaggedByMe', uid is not null and exists (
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
      'privatePlan', enrollment.private_plan,
      'milestoneCompletions', coalesce(enrollment.milestone_completions, '{}'::jsonb),
      'logDates', coalesce((
        select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
        from public.daily_logs
        where daily_logs.enrollment_id = enrollment.id
          and not daily_logs.skipped
      ), '[]'::jsonb),
      'skipDates', coalesce((
        select jsonb_agg(daily_logs.log_date order by daily_logs.log_date)
        from public.daily_logs
        where daily_logs.enrollment_id = enrollment.id
          and daily_logs.skipped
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

grant execute on function public.my_missions() to authenticated;
grant execute on function public.mission_detail(text) to anon, authenticated;
