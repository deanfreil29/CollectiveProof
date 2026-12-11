-- Logged-out visitors can open every live/unlisted challenge and Proof Board card.
-- They still cannot start a challenge, check in, log a reading, or rate.
-- Instructions stay hidden unless content_review_status is approved.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

create or replace function public.browse_missions()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_active_member() then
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
        'copyApproved', missions.content_review_status = 'approved',
        'withYou', public.challenge_with_you(missions.id)
      )
      order by missions.name
    )
    from public.missions
    where status in ('live', 'unlisted')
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

create or replace function public.review_page(p_kind text, p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  mission public.missions%rowtype;
  item public.review_items%rowtype;
  found_item boolean := false;
  entry jsonb;
  rating_count integer := 0;
  effects jsonb := '[]'::jsonb;
  stopped_percent numeric;
  cost text;
  mine jsonb;
begin
  if uid is not null and not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized');
  end if;

  if p_kind = 'mission' then
    select * into mission
    from public.missions
    where slug = p_slug
      and status in ('live', 'unlisted');

    if not found then
      return jsonb_build_object('ok', false, 'code', 'missing');
    end if;

    entry := jsonb_build_object(
      'kind', 'mission',
      'id', mission.id,
      'slug', mission.slug,
      'name', mission.name,
      'category', mission.category::text,
      'type', mission.type::text,
      'conditions', public.condition_slugs(mission.id),
      'target', mission.target_metric,
      'drugClass', null,
      'score', public.score_for_mission(mission.id)
    );

    select count(*)::integer into rating_count
    from public.ratings
    join public.enrollments on enrollments.id = ratings.enrollment_id
    where enrollments.mission_id = mission.id
      and ratings.hidden is not true;

    if uid is not null then
      select jsonb_build_object('stars', ratings.stars, 'verified', ratings.verified_numbers)
      into mine
      from public.ratings
      join public.enrollments on enrollments.id = ratings.enrollment_id
      where enrollments.mission_id = mission.id
        and enrollments.member_id = uid
        and ratings.hidden is not true
      order by ratings.created_at desc
      limit 1;
    end if;

    if rating_count >= 10 then
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', effect_name,
        'percent', percent
      ) order by percent desc, effect_name), '[]'::jsonb)
      into effects
      from (
        select side_effects.effect as effect_name,
          round(100.0 * count(*) / rating_count)::integer as percent
        from public.side_effects
        join public.ratings on ratings.id = side_effects.rating_id
        join public.enrollments on enrollments.id = ratings.enrollment_id
        where enrollments.mission_id = mission.id
          and ratings.hidden is not true
          and length(btrim(side_effects.effect)) > 0
        group by side_effects.effect
        order by percent desc, effect_name
        limit 8
      ) grouped;

      select round(100.0 * count(distinct ratings.id) / rating_count)::integer
      into stopped_percent
      from public.ratings
      join public.enrollments on enrollments.id = ratings.enrollment_id
      join public.side_effects on side_effects.rating_id = ratings.id
      where enrollments.mission_id = mission.id
        and ratings.hidden is not true
        and side_effects.stopped_because_of_it;
    end if;

    cost := case
      when mission.content_review_status = 'approved'
        and mission.content_review_label not ilike '%draft%'
        and mission.estimated_cost is not null
        and mission.estimated_cost not ilike '%draft%'
        and mission.estimated_cost not ilike '%sample%'
      then mission.estimated_cost
      else null
    end;

    return jsonb_build_object(
      'ok', true,
      'item', entry,
      'effectsReady', rating_count >= 10,
      'effects', effects,
      'stoppedPercent', stopped_percent,
      'cost', cost,
      'reviews', coalesce((
        select jsonb_agg(review order by review->>'verified' desc, (review->>'helpful')::integer desc, review->>'createdAt' desc)
        from (
          select jsonb_build_object(
            'id', ratings.id,
            'username', profiles.username,
            'stars', ratings.stars,
            'text', nullif(btrim(ratings.review_text), ''),
            'verified', ratings.verified_numbers,
            'helpful', ratings.helpful_count,
            'mine', uid is not null and ratings.member_id = uid,
            'voted', uid is not null and exists (
              select 1 from public.rating_votes
              where rating_votes.rating_id = ratings.id
                and rating_votes.member_id = uid
            ),
            'createdAt', ratings.created_at
          ) as review
          from public.ratings
          join public.enrollments on enrollments.id = ratings.enrollment_id
          join public.profiles on profiles.id = ratings.member_id
          where enrollments.mission_id = mission.id
            and ratings.hidden is not true
          order by ratings.verified_numbers desc, ratings.helpful_count desc, ratings.created_at desc
          limit 50
        ) listed
      ), '[]'::jsonb),
      'mine', mine
    );
  end if;

  if p_kind = 'item' then
    select * into item from public.review_items where slug = p_slug;
    found_item := found;

    if not found_item then
      return jsonb_build_object('ok', false, 'code', 'missing');
    end if;

    entry := jsonb_build_object(
      'kind', 'item',
      'id', item.id,
      'slug', item.slug,
      'name', item.name,
      'category', item.category::text,
      'type', 'review',
      'conditions', coalesce((
        select jsonb_build_array(conditions.slug)
        from public.conditions
        where conditions.id = item.condition_id
      ), '[]'::jsonb),
      'target', coalesce(item.target_metric, 'other'),
      'drugClass', case
        when item.drug_class is null or item.drug_class ilike '%draft%' then null
        else item.drug_class
      end,
      'score', public.score_for_item(item.id)
    );

    select count(*)::integer into rating_count
    from public.ratings
    where review_item_id = item.id
      and hidden is not true;

    if uid is not null then
      select jsonb_build_object('stars', stars, 'verified', verified_numbers)
      into mine
      from public.ratings
      where review_item_id = item.id
        and member_id = uid
        and hidden is not true
      order by created_at desc
      limit 1;
    end if;

    if rating_count >= 10 then
      select coalesce(jsonb_agg(jsonb_build_object(
        'name', effect_name,
        'percent', percent
      ) order by percent desc, effect_name), '[]'::jsonb)
      into effects
      from (
        select side_effects.effect as effect_name,
          round(100.0 * count(*) / rating_count)::integer as percent
        from public.side_effects
        join public.ratings on ratings.id = side_effects.rating_id
        where ratings.review_item_id = item.id
          and ratings.hidden is not true
          and length(btrim(side_effects.effect)) > 0
        group by side_effects.effect
        order by percent desc, effect_name
        limit 8
      ) grouped;

      select round(100.0 * count(distinct ratings.id) / rating_count)::integer
      into stopped_percent
      from public.ratings
      join public.side_effects on side_effects.rating_id = ratings.id
      where ratings.review_item_id = item.id
        and ratings.hidden is not true
        and side_effects.stopped_because_of_it;
    end if;

    cost := case
      when item.content_review_status = 'approved'
        and item.content_review_label not ilike '%draft%'
        and item.typical_cost is not null
        and item.typical_cost not ilike '%draft%'
        and item.typical_cost not ilike '%sample%'
      then item.typical_cost
      else null
    end;

    return jsonb_build_object(
      'ok', true,
      'item', entry,
      'effectsReady', rating_count >= 10,
      'effects', effects,
      'stoppedPercent', stopped_percent,
      'cost', cost,
      'reviews', coalesce((
        select jsonb_agg(review order by review->>'verified' desc, (review->>'helpful')::integer desc, review->>'createdAt' desc)
        from (
          select jsonb_build_object(
            'id', ratings.id,
            'username', profiles.username,
            'stars', ratings.stars,
            'text', nullif(btrim(ratings.review_text), ''),
            'verified', ratings.verified_numbers,
            'helpful', ratings.helpful_count,
            'mine', uid is not null and ratings.member_id = uid,
            'voted', uid is not null and exists (
              select 1 from public.rating_votes
              where rating_votes.rating_id = ratings.id
                and rating_votes.member_id = uid
            ),
            'createdAt', ratings.created_at
          ) as review
          from public.ratings
          join public.profiles on profiles.id = ratings.member_id
          where ratings.review_item_id = item.id
            and ratings.hidden is not true
          order by ratings.verified_numbers desc, ratings.helpful_count desc, ratings.created_at desc
          limit 50
        ) listed
      ), '[]'::jsonb),
      'mine', mine
    );
  end if;

  return jsonb_build_object('ok', false, 'code', 'missing');
end;
$$;

create or replace function public.review_catalog()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    select jsonb_agg(entry order by entry->>'name')
    from (
      select jsonb_build_object(
        'kind', 'mission',
        'id', missions.id,
        'slug', missions.slug,
        'name', missions.name,
        'category', missions.category::text,
        'type', missions.type::text,
        'conditions', public.condition_slugs(missions.id),
        'target', missions.target_metric,
        'drugClass', null,
        'score', public.score_for_mission(missions.id)
      ) as entry
      from public.missions
      where (
        missions.type = 'science_backed' and missions.status in ('live', 'unlisted')
      ) or (
        missions.type = 'community' and missions.status = 'live'
      )
      union all
      select jsonb_build_object(
        'kind', 'item',
        'id', review_items.id,
        'slug', review_items.slug,
        'name', review_items.name,
        'category', review_items.category::text,
        'type', 'review',
        'conditions', coalesce((
          select jsonb_build_array(conditions.slug)
          from public.conditions
          where conditions.id = review_items.condition_id
        ), '[]'::jsonb),
        'target', coalesce(review_items.target_metric, 'other'),
        'drugClass', case
          when review_items.drug_class is null or review_items.drug_class ilike '%draft%' then null
          else review_items.drug_class
        end,
        'score', public.score_for_item(review_items.id)
      )
      from public.review_items
    ) listed
  ), '[]'::jsonb);
end;
$$;

create or replace function public.proof_leaderboard()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_active_member() then
    return '[]'::jsonb;
  end if;

  return coalesce((
    with ranked as (
      select
        row_number() over (order by scores.score desc, scores.username asc) as place,
        scores.member_id,
        scores.username,
        scores.score,
        scores.completion,
        scores.challenges,
        scores.extra_days,
        scores.completed,
        scores.bp,
        scores.ldl
      from public.proof_member_scores() scores
      where scores.score > 0
    ),
    top as (
      select * from ranked order by ranked.place limit 10
    )
    select jsonb_agg(
      jsonb_build_object(
        'rank', top.place,
        'username', top.username,
        'score', top.score,
        'completion', top.completion,
        'challenges', top.challenges,
        'extraDays', top.extra_days,
        'completed', top.completed,
        'bp', top.bp,
        'ldl', top.ldl,
        'tg150', coalesce(tg.mg < 150, false),
        'apob100', coalesce(apob.mg < 100, false),
        'apob80', coalesce(apob.mg < 80, false),
        'apob65', coalesce(apob.mg < 65, false)
      )
      order by top.place
    )
    from top
    left join lateral (
      select
        case
          when readings.unit = 'mmol_l' then readings.value * 88.57
          else readings.value
        end as mg
      from public.readings
      where readings.member_id = top.member_id
        and readings.metric = 'triglycerides'
        and readings.unit in ('mg_dl', 'mmol_l')
      order by readings.measured_at desc
      limit 1
    ) tg on true
    left join lateral (
      select readings.value as mg
      from public.readings
      where readings.member_id = top.member_id
        and readings.metric::text = 'apob'
        and readings.unit = 'mg_dl'
      order by readings.measured_at desc
      limit 1
    ) apob on true
  ), '[]'::jsonb);
end;
$$;

grant execute on function public.browse_missions() to anon, authenticated;
grant execute on function public.mission_detail(text) to anon, authenticated;
grant execute on function public.review_page(text, text) to anon, authenticated;
grant execute on function public.review_catalog() to anon, authenticated;
grant execute on function public.proof_leaderboard() to anon, authenticated;

notify pgrst, 'reload schema';
