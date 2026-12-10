-- Season entries are public on the board unless the member opts out.
-- keep_private is enforced inside season_board, not in the browser.
-- Members cannot flip the flag with a direct table update. apply_season_privacy does that.
-- Safe to re-run. Paste after 20261204080000_seasons_full.sql.

alter table public.season_entries
  add column if not exists keep_private boolean not null default false;

comment on column public.season_entries.keep_private is
  'When true, other people do not see this entry on the season board, awards, or season points list. Readings stay private either way.';

create or replace function public.protect_season_entry()
returns trigger
language plpgsql
set search_path = public
as $fn$
begin
  if tg_op = 'UPDATE' then
    new.id := old.id;
    new.season_id := old.season_id;
    new.user_id := old.user_id;
    new.condition := old.condition;
    new.bib_number := old.bib_number;
    new.starting_mission_ids := old.starting_mission_ids;
    new.high_ldl_acknowledged_at := old.high_ldl_acknowledged_at;
    new.registered_at := old.registered_at;
    new.created_at := old.created_at;
    new.marker := old.marker;
    new.bp_red_flag_cleared_at := old.bp_red_flag_cleared_at;
    new.bp_doctor_knows_at := old.bp_doctor_knows_at;

    if current_user = 'authenticated' then
      new.outlier_cleared_at := old.outlier_cleared_at;
      new.outlier_cleared_by := old.outlier_cleared_by;
      new.keep_private := old.keep_private;
    end if;

    if new.personal_goal is not null then
      new.personal_goal := nullif(btrim(new.personal_goal), '');
      if new.personal_goal is not null and char_length(new.personal_goal) > 280 then
        raise exception 'Personal goal is too long.';
      end if;
    end if;
  end if;

  return new;
end;
$fn$;

create or replace function public.apply_season_privacy(p_slug text, p_keep boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  updated integer := 0;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  if (timezone('America/Los_Angeles', now()))::date >= season.official_results_on then
    return jsonb_build_object(
      'ok', false,
      'code', 'results_posted',
      'message', 'Official results are posted, so this setting can no longer change.'
    );
  end if;

  update public.season_entries
  set keep_private = coalesce(p_keep, false)
  where season_id = season.id
    and user_id = uid;

  get diagnostics updated = row_count;

  return jsonb_build_object('ok', true, 'updated', updated);
end;
$fn$;

revoke all on function public.apply_season_privacy(text, boolean) from public, anon;
grant execute on function public.apply_season_privacy(text, boolean) to authenticated, service_role;

create or replace function public.season_board(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  today date := public.season_today();
  participant boolean;
  admin boolean := public.is_admin();
  visibility text := coalesce(public.season_setting_text('leaderboard_visibility', 'value'), 'participants');
  min_div integer := coalesce(public.season_setting_number('min_division_size'), 10)::integer;
  base_days integer := coalesce(public.season_setting_number('bp_baseline_days'), 7)::integer;
  fin_days integer := coalesce(public.season_setting_number('bp_finish_days'), 7)::integer;
  min_days integer := coalesce(public.season_setting_number('bp_min_reading_days'), 3)::integer;
  awards boolean := coalesce((select (value ->> 'value')::boolean from public.season_config where key = 'drop_awards'), true);
  can_view boolean;
  mine jsonb;
  boards jsonb;
  points jsonb;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = lower(btrim(coalesce(p_slug, '')));

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  participant := exists (
    select 1 from public.season_entries where season_id = season.id and user_id = uid
  );
  can_view := participant or admin or visibility <> 'participants';

  if participant and not exists (
    select 1
    from public.leaderboard_visits
    where season_id = season.id
      and user_id = uid
      and (visited_at at time zone 'America/Los_Angeles')::date = today
  ) then
    insert into public.leaderboard_visits (season_id, user_id) values (season.id, uid);
  end if;

  create temporary table if not exists pg_temp.season_board_rows on commit drop as
  select * from public.season_entry_results(season.id, today) limit 0;
  delete from pg_temp.season_board_rows where true;
  insert into pg_temp.season_board_rows
  select * from public.season_entry_results(season.id, today);

  -- Drop other people's private entries before any JSON is built.
  -- The signed-in member still sees their own row. Ranks are then rebuilt
  -- from whoever remains, so a private percent never shifts a public rank.
  delete from pg_temp.season_board_rows as hidden
  where hidden.user_id <> uid
    and exists (
      select 1
      from public.season_entries as entry
      where entry.id = hidden.entry_id
        and entry.keep_private
    );

  with ranked as (
    select
      entry_id,
      rank() over (
        partition by condition
        order by coalesce(hold, 0) desc, drop_pct desc nulls last
      )::integer as overall_rank,
      rank() over (
        partition by condition, cohort_key
        order by coalesce(hold, 0) desc, drop_pct desc nulls last
      )::integer as cohort_rank
    from pg_temp.season_board_rows
    where status = 'placed'
  )
  update pg_temp.season_board_rows as visible
  set
    overall_rank = ranked.overall_rank,
    cohort_rank = ranked.cohort_rank
  from ranked
  where visible.entry_id = ranked.entry_id;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'entryId', r.entry_id,
      'condition', r.condition,
      'marker', r.marker,
      'bibNumber', r.bib_number,
      'baseline', r.baseline,
      'baselineDiastolic', r.baseline_diastolic,
      'baselineDays', r.baseline_days,
      'latest', r.latest,
      'latestDiastolic', r.latest_diastolic,
      'latestDays', r.latest_days,
      'latestOn', r.latest_on,
      'official', r.official,
      'linkedFinish', r.linked_finish,
      'dropAbs', r.drop_abs,
      'dropPct', r.drop_pct,
      'tierLabel', r.tier_label,
      'status', r.status,
      'cohortKey', r.cohort_key,
      'cohortLabel', r.cohort_label,
      'rank', r.overall_rank,
      'cohortRank', r.cohort_rank,
      'placedCount', (
        select count(*) from pg_temp.season_board_rows x
        where x.condition = r.condition and x.status = 'placed'
      ),
      'cohortSize', (
        select count(*) from pg_temp.season_board_rows x
        where x.condition = r.condition and x.cohort_key = r.cohort_key
      )
    )
    order by r.condition
  ), '[]'::jsonb)
  into mine
  from pg_temp.season_board_rows r
  where r.user_id = uid;

  if can_view then
    select coalesce(jsonb_agg(board order by board ->> 'condition'), '[]'::jsonb)
    into boards
    from (
      select jsonb_build_object(
        'condition', c.condition,
        'entrants', (select count(*) from pg_temp.season_board_rows x where x.condition = c.condition),
        'placed', (select count(*) from pg_temp.season_board_rows x where x.condition = c.condition and x.status = 'placed'),
        'rows', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'rank', x.overall_rank,
              'cohortRank', x.cohort_rank,
              'username', x.username,
              'bibNumber', x.bib_number,
              'tierLabel', x.tier_label,
              'dropPct', x.drop_pct,
              'cohortKey', x.cohort_key,
              'official', x.official,
              'isMe', x.user_id = uid
            )
            order by x.overall_rank, x.username
          )
          from pg_temp.season_board_rows x
          where x.condition = c.condition and x.status = 'placed'
        ), '[]'::jsonb),
        'cohorts', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'key', band.item ->> 'key',
              'label', band.item ->> 'label',
              'size', (
                select count(*) from pg_temp.season_board_rows x
                where x.condition = c.condition and x.cohort_key = band.item ->> 'key'
              ),
              'shown', (
                select count(*) from pg_temp.season_board_rows x
                where x.condition = c.condition and x.cohort_key = band.item ->> 'key'
              ) >= min_div
            )
            order by band.n
          )
          from public.season_config cfg
          cross join lateral jsonb_array_elements(cfg.value -> 'bands') with ordinality as band(item, n)
          where cfg.key = case c.condition when 'blood_pressure' then 'bp_cohorts' else 'cholesterol_cohorts' end
        ), '[]'::jsonb),
        'award', case when awards then (
          select jsonb_build_object(
            'username', x.username,
            'bibNumber', x.bib_number,
            'dropPct', x.drop_pct,
            'official', x.official,
            'isMe', x.user_id = uid
          )
          from pg_temp.season_board_rows x
          where x.condition = c.condition and x.status = 'placed' and x.drop_pct > 0
          order by x.drop_pct desc, x.registered_at
          limit 1
        ) end,
        'cohortAwards', case when awards then coalesce((
          select jsonb_agg(top order by top ->> 'cohortKey')
          from (
            select distinct on (x.cohort_key)
              jsonb_build_object(
                'cohortKey', x.cohort_key,
                'username', x.username,
                'bibNumber', x.bib_number,
                'dropPct', x.drop_pct,
                'official', x.official,
                'isMe', x.user_id = uid
              ) as top
            from pg_temp.season_board_rows x
            where x.condition = c.condition
              and x.status = 'placed'
              and x.drop_pct > 0
              and (
                select count(*) from pg_temp.season_board_rows y
                where y.condition = c.condition and y.cohort_key = x.cohort_key
              ) >= min_div
            order by x.cohort_key, x.drop_pct desc, x.registered_at
          ) tops
        ), '[]'::jsonb) else '[]'::jsonb end
      ) as board
      from (
        select distinct x.condition from pg_temp.season_board_rows x
      ) c
    ) boards_rows;

    select coalesce(jsonb_agg(
      jsonb_build_object(
        'username', p.username,
        'score', p.score,
        'isMe', p.member_id = uid,
        'cholesterolCohort', p.chol_cohort,
        'bpCohort', p.bp_cohort
      )
      order by p.score desc, p.username
    ), '[]'::jsonb)
    into points
    from (
      select
        people.user_id as member_id,
        people.username,
        coalesce(scores.score, 0) as score,
        max(people.cohort_key) filter (where people.condition = 'cholesterol') as chol_cohort,
        max(people.cohort_key) filter (where people.condition = 'blood_pressure') as bp_cohort
      from pg_temp.season_board_rows people
      left join public.season_proof_points(season.starts_on, least(today, season.ends_on)) scores
        on scores.member_id = people.user_id
      group by people.user_id, people.username, scores.score
    ) p;
  end if;

  return jsonb_build_object(
    'ok', true,
    'participant', participant,
    'canView', can_view,
    'today', to_char(today, 'YYYY-MM-DD'),
    'final', today >= season.official_results_on,
    'minDivisionSize', min_div,
    'bpBaselineDays', base_days,
    'bpFinishDays', fin_days,
    'bpMinDays', min_days,
    'mine', coalesce(mine, '[]'::jsonb),
    'boards', coalesce(boards, '[]'::jsonb),
    'points', coalesce(points, '[]'::jsonb)
  );
end;
$fn$;


notify pgrst, 'reload schema';
