-- Draft science grades for every science-backed challenge, and a finished-challenge review.
-- The letter is published on the Proof Board. Challenge instructions stay unapproved.
-- A clinician still needs to approve each grade. Science outcome text stays empty here.
-- Review saves a community grade (1 to 5) and the member's before-and-after outcome.
-- Shared numbers can enter community outcome totals. The share choice starts off.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- Click Run with nothing highlighted. Safe to re-run.

update public.missions as mission
set
  science_grade = grades.grade::public.science_grade,
  grade_public = true
from (
  values
    ('30-minute-daily-walk', 'A'),
    ('obtain-150-minutes-exercise-per-week', 'A'),
    ('cut-sodium', 'A'),
    ('build-a-dash-plate', 'A'),
    ('mediterranean-diet', 'A'),
    ('oats-every-morning', 'A'),
    ('plant-sterols-2g-a-day', 'A'),
    ('psyllium-10g-a-day', 'A'),
    ('switch-to-filtered-coffee', 'A'),
    ('try-the-portfolio-diet', 'A'),
    ('lose-5-to-10-percent', 'A'),
    ('quit-smoking', 'A'),
    ('switch-your-cooking-salt', 'A'),
    ('skip-trans-fat', 'A'),
    ('handful-of-nuts-daily', 'B'),
    ('olive-oil-for-butter', 'B'),
    ('lift-twice-a-week', 'B'),
    ('add-a-scoop-of-beans', 'B'),
    ('take-an-alcohol-break', 'B'),
    ('wall-sits', 'B'),
    ('fish-poultry-or-beans', 'B'),
    ('low-fat-dairy', 'B'),
    ('one-serving-of-soy', 'B'),
    ('potassium-rich-foods', 'B'),
    ('slow-breathing', 'B'),
    ('yoga-or-tai-chi', 'B'),
    ('avoid-sugar-sweetened-drinks', 'B'),
    ('attend-a-fitness-class-once-a-week', 'B'),
    ('complete-a-5k', 'B'),
    ('complete-a-10k', 'B'),
    ('complete-a-half-marathon', 'B'),
    ('complete-a-marathon', 'B'),
    ('sign-up-and-finish-a-race', 'B'),
    ('finish-a-charity-walk-5-10-miles', 'B'),
    ('daily-meditation', 'C'),
    ('check-for-sleep-apnea', 'C'),
    ('sleep-7-9-hours', 'C'),
    ('quit-vaping', 'C')
) as grades(slug, grade)
where mission.slug = grades.slug
  and mission.type is distinct from 'community';

create or replace function public.score_for_mission(p_mission_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  stars numeric;
  star_count integer;
  science text;
  outcome_ready boolean := false;
  outcome_label text := null;
  outcome_rank numeric := null;
  has_direct_review boolean;
  has_outcome boolean;
begin
  select * into mission from public.missions where id = p_mission_id;

  if not found then
    return '{}'::jsonb;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'ratings'
      and column_name = 'mission_id'
  ) into has_direct_review;

  if has_direct_review then
    execute $stars$
      select round(avg(ratings.stars)::numeric, 1), count(*)::integer
      from public.ratings
      left join public.enrollments on enrollments.id = ratings.enrollment_id
      where (ratings.mission_id = $1 or enrollments.mission_id = $1)
        and ratings.hidden is not true
    $stars$
    into stars, star_count
    using p_mission_id;
  else
    select round(avg(ratings.stars)::numeric, 1), count(*)::integer
    into stars, star_count
    from public.ratings
    join public.enrollments on enrollments.id = ratings.enrollment_id
    where enrollments.mission_id = p_mission_id
      and ratings.hidden is not true;
  end if;

  if coalesce(star_count, 0) = 0 then
    stars := null;
  end if;

  if mission.type = 'community' then
    science := 'not_studied';
  elsif mission.grade_public
    and mission.science_grade::text in ('A', 'B', 'C', 'D')
  then
    science := mission.science_grade::text;
  elsif mission.content_review_status = 'approved'
    and coalesce(mission.content_review_label, '') not ilike '%draft%'
    and mission.science_grade is not null
    and coalesce(mission.science_note, '') not ilike '%draft%'
    and coalesce(mission.science_note, '') not ilike '%sample%'
  then
    science := mission.science_grade::text;
  else
    science := 'in_review';
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'missions'
      and column_name = 'science_outcome_label'
  ) and exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'missions'
      and column_name = 'science_outcome_rank'
  ) into has_outcome;

  if has_outcome then
    execute $outcome$
      select science_outcome_label, science_outcome_rank
      from public.missions
      where id = $1
    $outcome$
    into outcome_label, outcome_rank
    using p_mission_id;
  end if;

  if has_outcome
    and mission.content_review_status = 'approved'
    and coalesce(mission.content_review_label, '') not ilike '%draft%'
    and outcome_label is not null
    and btrim(outcome_label) <> ''
    and outcome_label not ilike '%draft%'
    and outcome_label not ilike '%sample%'
  then
    outcome_ready := true;
    outcome_label := btrim(outcome_label);
  else
    outcome_ready := false;
    outcome_label := null;
    outcome_rank := null;
  end if;

  return jsonb_build_object(
    'science', science,
    'scienceOutcome', jsonb_build_object(
      'ready', outcome_ready,
      'label', outcome_label,
      'rank', outcome_rank
    ),
    'stars', stars,
    'starCount', coalesce(star_count, 0),
    'lowerIsBetter', mission.target_metric is distinct from 'hdl',
    'clean', public.pooled_stats(mission.id, 'clean'),
    'combo', public.pooled_stats(mission.id, 'combo')
  );
end;
$$;

alter table public.ratings
  add column if not exists member_outcome jsonb;

alter table public.ratings
  drop constraint if exists ratings_member_outcome_object;

alter table public.ratings
  add constraint ratings_member_outcome_object
  check (member_outcome is null or jsonb_typeof(member_outcome) = 'object');

comment on column public.ratings.member_outcome is
  'The member''s own before-and-after outcome for this review. Community totals use shared readings, not this column.';

create or replace function public.submit_challenge_review(
  p_enrollment_id uuid,
  p_stars integer,
  p_medication_changed boolean,
  p_share boolean,
  p_readings jsonb,
  p_confirm_unusual boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  enrollment public.enrollments%rowtype;
  target text;
  days integer;
  conds text[] := '{}';
  covers_both boolean := false;
  ldl_start numeric;
  ldl_end numeric;
  ldl_unit text;
  done boolean := false;
  has_milestones boolean := false;
  milestones_done boolean := false;
  item jsonb;
  metric text;
  phase text;
  unit text;
  val numeric;
  seen text[] := '{}';
  marker text;
  assessment jsonb;
  unusual boolean := false;
  unusual_message text;
  start_at timestamptz;
  end_at timestamptz;
  start_sys numeric;
  end_sys numeric;
  start_dia numeric;
  end_dia numeric;
  start_val numeric;
  end_val numeric;
  chosen_unit text;
  outcome jsonb;
  stored jsonb := '[]'::jsonb;
  rating_id uuid;
  old_verified boolean := false;
  verified boolean := false;
  has_link boolean := false;
  has_links boolean := false;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_stars is null or p_stars < 1 or p_stars > 5 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose a community grade from 1 to 5.');
  end if;

  if p_medication_changed is null then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Say whether you started or changed a medicine.');
  end if;

  select * into enrollment
  from public.enrollments
  where id = p_enrollment_id
    and member_id = uid
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge could not be found.');
  end if;

  select missions.target_metric, missions.duration_days
  into target, days
  from public.missions
  where missions.id = enrollment.mission_id;

  if target is null then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That challenge could not be found.');
  end if;

  select coalesce(array_agg(conditions.slug), '{}')
  into conds
  from public.mission_conditions
  join public.conditions on conditions.id = mission_conditions.condition_id
  where mission_conditions.mission_id = enrollment.mission_id;

  covers_both := 'blood_pressure' = any (conds) and 'cholesterol' = any (conds);

  done := enrollment.status in ('completed', 'ended_early');

  if not done then
    done := ((enrollment.started_at at time zone 'America/Los_Angeles')::date + greatest(coalesce(days, 1), 1))
      <= (now() at time zone 'America/Los_Angeles')::date;
  end if;

  select exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'enrollments'
      and column_name = 'milestone_completions'
  ) into has_milestones;

  if not done and has_milestones then
    execute $milestones$
      select
        nullif(btrim(milestone_completions ->> 'sign-up'), '') is not null
        and nullif(btrim(milestone_completions ->> 'finish'), '') is not null
      from public.enrollments
      where id = $1
    $milestones$
    into milestones_done
    using enrollment.id;
    done := coalesce(milestones_done, false);
  end if;

  if not done then
    return jsonb_build_object('ok', false, 'code', 'not_complete', 'message', 'Review opens when the challenge is complete.');
  end if;

  if p_readings is null or jsonb_typeof(p_readings) <> 'array' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if jsonb_array_length(p_readings) = 0 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if not covers_both and target = 'blood_pressure' and jsonb_array_length(p_readings) <> 4 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers before and after.');
  end if;

  if not covers_both and target <> 'blood_pressure' and jsonb_array_length(p_readings) <> 2 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if not covers_both and target not in (
    'blood_pressure', 'ldl', 'hdl', 'triglycerides', 'total_cholesterol', 'apob', 'weight'
  ) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'This challenge does not have a number to report as an outcome.');
  end if;

  start_at := enrollment.started_at;
  end_at := least(now(), coalesce(enrollment.ended_at, now()));

  if start_at > now() then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'That challenge has not started.');
  end if;

  if end_at <= start_at then
    end_at := least(now(), start_at + interval '1 minute');
  end if;

  for item in select value from jsonb_array_elements(p_readings)
  loop
    if jsonb_typeof(item) <> 'object' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter a number for each outcome.');
    end if;

    metric := item ->> 'metric';
    phase := item ->> 'phase';
    unit := item ->> 'unit';

    if phase not in ('start', 'end') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
    end if;

    marker := metric || ':' || phase;

    if marker = any (seen) then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter each outcome number once.');
    end if;

    seen := seen || marker;

    begin
      val := (item ->> 'value')::numeric;
    exception
      when others then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter a number for each outcome.');
    end;

    if metric in ('systolic', 'diastolic') then
      if not (covers_both or target = 'blood_pressure') or unit is distinct from 'mmhg' then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter blood pressure in mmHg.');
      end if;
    elsif covers_both and metric = 'ldl' then
      if unit not in ('mg_dl', 'mmol_l') then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
      end if;
    elsif covers_both then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter blood pressure, LDL, or both.');
    elsif metric is distinct from target then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the outcome for this challenge.');
    elsif target = 'apob' and unit is distinct from 'mg_dl' then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'ApoB is entered in mg/dL.');
    elsif target = 'weight' and unit not in ('kg', 'lb') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter weight in lb or kg.');
    elsif target <> 'weight' and unit not in ('mg_dl', 'mmol_l') then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose mg/dL or mmol/L.');
    end if;

    assessment := public.assess_reading(metric, val, unit);

    if coalesce((assessment ->> 'impossible')::boolean, false) then
      return jsonb_build_object(
        'ok', false,
        'code', 'impossible',
        'message', coalesce(assessment ->> 'impossible_message', 'That number does not look possible.')
      );
    end if;

    if coalesce((assessment ->> 'unusual')::boolean, false) then
      unusual := true;
      unusual_message := coalesce(unusual_message, assessment ->> 'unusual_message', 'Are you sure?');
    end if;

    if metric = 'systolic' and phase = 'start' then
      start_sys := val;
    elsif metric = 'systolic' and phase = 'end' then
      end_sys := val;
    elsif metric = 'diastolic' and phase = 'start' then
      start_dia := val;
    elsif metric = 'diastolic' and phase = 'end' then
      end_dia := val;
    elsif covers_both and metric = 'ldl' and phase = 'start' then
      ldl_start := val;
    elsif covers_both and metric = 'ldl' and phase = 'end' then
      ldl_end := val;
    elsif phase = 'start' then
      start_val := val;
    else
      end_val := val;
    end if;

    if covers_both and metric = 'ldl' then
      if ldl_unit is null then
        ldl_unit := unit;
      elsif ldl_unit is distinct from unit then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Use the same unit before and after.');
      end if;
    elsif metric not in ('systolic', 'diastolic') then
      if chosen_unit is null then
        chosen_unit := unit;
      elsif chosen_unit is distinct from unit then
        return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Use the same unit before and after.');
      end if;
    end if;

    stored := stored || jsonb_build_array(jsonb_build_object(
      'metric', metric,
      'value', val,
      'unit', unit,
      'measured_at', case when phase = 'start' then start_at else end_at end
    ));
  end loop;

  if covers_both then
    if start_sys is null and ldl_start is null then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter blood pressure, LDL, or both.');
    end if;

    if (start_sys is not null or end_sys is not null or start_dia is not null or end_dia is not null)
      and (start_sys is null or end_sys is null or start_dia is null or end_dia is null)
    then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers before and after.');
    end if;

    if start_sys is not null and (start_sys <= start_dia or end_sys <= end_dia) then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'The top number has to be higher than the bottom number.');
    end if;

    if (ldl_start is not null or ldl_end is not null)
      and (ldl_start is null or ldl_end is null or ldl_unit is null)
    then
      return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the LDL before and after numbers.');
    end if;
  elsif target = 'blood_pressure'
    and (start_sys is null or end_sys is null or start_dia is null or end_dia is null)
  then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter both blood pressure numbers before and after.');
  elsif target = 'blood_pressure' and (start_sys <= start_dia or end_sys <= end_dia) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'The top number has to be higher than the bottom number.');
  elsif target <> 'blood_pressure' and (start_val is null or end_val is null or chosen_unit is null) then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter the before and after numbers.');
  end if;

  if unusual and not coalesce(p_confirm_unusual, false) then
    return jsonb_build_object(
      'ok', false,
      'code', 'needs_confirmation',
      'message', unusual_message,
      'results', jsonb_build_array(jsonb_build_object('unusual_message', unusual_message))
    );
  end if;

  if start_sys is not null and ldl_start is not null then
    outcome := jsonb_build_object(
      'before', start_sys,
      'after', end_sys,
      'beforeDia', start_dia,
      'afterDia', end_dia,
      'unit', 'mmhg',
      'ldl', jsonb_build_object('before', ldl_start, 'after', ldl_end, 'unit', ldl_unit)
    );
  elsif start_sys is not null then
    outcome := jsonb_build_object(
      'before', start_sys,
      'after', end_sys,
      'beforeDia', start_dia,
      'afterDia', end_dia,
      'unit', 'mmhg'
    );
  elsif ldl_start is not null then
    outcome := jsonb_build_object(
      'before', ldl_start,
      'after', ldl_end,
      'unit', ldl_unit
    );
  else
    outcome := jsonb_build_object(
      'before', start_val,
      'after', end_val,
      'unit', chosen_unit
    );
  end if;

  select id, verified_numbers
  into rating_id, old_verified
  from public.ratings
  where member_id = uid
    and enrollment_id = enrollment.id
  order by created_at desc
  limit 1
  for update;

  if rating_id is null then
    select id, verified_numbers
    into rating_id, old_verified
    from public.ratings
    where member_id = uid
      and mission_id = enrollment.mission_id
    order by created_at desc
    limit 1
    for update;
  end if;

  verified := coalesce(p_share, false) or coalesce(old_verified, false);

  if rating_id is null then
    insert into public.ratings (
      member_id,
      enrollment_id,
      stars,
      verified_numbers,
      medication_changed,
      member_outcome
    )
    values (uid, enrollment.id, p_stars, verified, p_medication_changed, outcome)
    returning id into rating_id;
  else
    update public.ratings
    set
      enrollment_id = enrollment.id,
      mission_id = null,
      stars = p_stars,
      verified_numbers = verified,
      medication_changed = p_medication_changed,
      member_outcome = outcome
    where id = rating_id;
  end if;

  if coalesce(p_share, false) then
    delete from public.readings
    where member_id = uid
      and enrollment_id = enrollment.id
      and metric_label = 'review';

    select exists (
      select 1
      from information_schema.tables
      where table_schema = 'public'
        and table_name = 'reading_enrollments'
    ) into has_links;

    if has_links then
      execute $linked$
        with inserted as (
          insert into public.readings (
            member_id, enrollment_id, metric, metric_label, value, unit, measured_at
          )
          select
            $1,
            $2,
            (reading ->> 'metric')::public.metric_type,
            'review',
            (reading ->> 'value')::numeric,
            (reading ->> 'unit')::public.reading_unit,
            (reading ->> 'measured_at')::timestamptz
          from jsonb_array_elements($3) as reading
          returning id
        )
        insert into public.reading_enrollments (reading_id, enrollment_id)
        select inserted.id, $2
        from inserted
        on conflict do nothing
      $linked$
      using uid, enrollment.id, stored;
    else
      insert into public.readings (
        member_id, enrollment_id, metric, metric_label, value, unit, measured_at
      )
      select
        uid,
        enrollment.id,
        (reading ->> 'metric')::public.metric_type,
        'review',
        (reading ->> 'value')::numeric,
        (reading ->> 'unit')::public.reading_unit,
        (reading ->> 'measured_at')::timestamptz
      from jsonb_array_elements(stored) as reading;
    end if;

    select exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'readings'
        and column_name = 'link_mode'
    ) into has_link;

    if has_link then
      update public.readings
      set link_mode = 'selected'
      where member_id = uid
        and enrollment_id = enrollment.id
        and metric_label = 'review';
    end if;

    if exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'readings'
        and column_name = 'keep_private'
    ) then
      update public.readings
      set keep_private = false
      where member_id = uid
        and enrollment_id = enrollment.id
        and metric_label = 'review';
    end if;

    update public.enrollments
    set share_results = true
    where id = enrollment.id
      and member_id = uid;
  end if;

  return jsonb_build_object('ok', true, 'ratingId', rating_id, 'outcome', outcome);
end;
$$;

create or replace function public.mission_direct_review_data(p_mission_id uuid)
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
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'code', 'missing');
  end if;

  return jsonb_build_object(
    'ok', true,
    'reviews', coalesce((
      select jsonb_agg(review order by (review->>'helpful')::integer desc, review->>'createdAt' desc)
      from (
        select jsonb_build_object(
          'id', ratings.id,
          'username', profiles.username,
          'stars', ratings.stars,
          'text', nullif(btrim(ratings.review_text), ''),
          'verified', ratings.verified_numbers,
          'helpful', ratings.helpful_count,
          'mine', ratings.member_id = uid,
          'voted', exists (
            select 1 from public.rating_votes
            where rating_votes.rating_id = ratings.id
              and rating_votes.member_id = uid
          ),
          'createdAt', ratings.created_at
        ) as review
        from public.ratings
        join public.profiles on profiles.id = ratings.member_id
        where ratings.mission_id = p_mission_id
          and ratings.hidden is not true
        order by ratings.helpful_count desc, ratings.created_at desc
        limit 50
      ) listed
    ), '[]'::jsonb),
    'mine', (
      select jsonb_build_object(
        'stars', ratings.stars,
        'verified', ratings.verified_numbers,
        'outcome', ratings.member_outcome
      )
      from public.ratings
      left join public.enrollments on enrollments.id = ratings.enrollment_id
      where ratings.member_id = uid
        and (
          ratings.mission_id = p_mission_id
          or enrollments.mission_id = p_mission_id
        )
      order by ratings.created_at desc
      limit 1
    )
  );
end;
$$;

revoke all on function public.submit_challenge_review(uuid, integer, boolean, boolean, jsonb, boolean) from public, anon;
grant execute on function public.submit_challenge_review(uuid, integer, boolean, boolean, jsonb, boolean) to authenticated;

notify pgrst, 'reload schema';
