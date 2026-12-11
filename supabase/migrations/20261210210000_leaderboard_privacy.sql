-- Proof Board opt-out: hide username and points from the named leaderboard.
-- The public board does not return badges or lab values.
-- Shared readings still count in community outcome totals. Private readings stay private.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter table public.profiles
  add column if not exists leaderboard_opt_out boolean not null default false;

comment on column public.profiles.leaderboard_opt_out is
  'When true, username and points stay off the public Proof Board. Shared readings still feed community outcome totals.';

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  dob date;
  uname text;
  opt_out boolean;
begin
  uname = nullif(btrim(new.raw_user_meta_data ->> 'username'), '');
  opt_out = coalesce((new.raw_user_meta_data ->> 'leaderboard_opt_out') in ('true', 't', '1', 'yes'), false);

  begin
    dob = (new.raw_user_meta_data ->> 'date_of_birth')::date;
  exception
    when others then
      raise exception 'Enter a real date of birth';
  end;

  if uname is null or uname !~ '^[A-Za-z0-9_]{3,20}$' then
    raise exception 'Username must be 3 to 20 letters, numbers, or underscores';
  end if;

  if dob is null or dob > (current_date - interval '18 years')::date then
    raise exception 'Members must be 18 or older';
  end if;

  if dob < date '1900-01-01' then
    raise exception 'Enter a real date of birth';
  end if;

  insert into public.profiles (id, username, date_of_birth, leaderboard_opt_out)
  values (new.id, uname, dob, opt_out);

  return new;
end;
$$;

create or replace function public.set_leaderboard_opt_out(p_opt_out boolean)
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

  update public.profiles
  set leaderboard_opt_out = coalesce(p_opt_out, false)
  where id = uid;

  return jsonb_build_object(
    'ok', true,
    'leaderboardOptOut', coalesce(p_opt_out, false)
  );
end;
$$;

revoke all on function public.set_leaderboard_opt_out(boolean) from public;
grant execute on function public.set_leaderboard_opt_out(boolean) to authenticated;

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
        scores.username,
        scores.score
      from public.proof_member_scores() scores
      join public.profiles profiles on profiles.id = scores.member_id
      where scores.score > 0
        and coalesce(profiles.leaderboard_opt_out, false) = false
    )
    select jsonb_agg(
      jsonb_build_object(
        'rank', ranked.place,
        'username', ranked.username,
        'score', ranked.score
      )
      order by ranked.place
    )
    from ranked
    where ranked.place <= 10
  ), '[]'::jsonb);
end;
$$;

create or replace function public.my_proof_standing()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
  opted_out boolean := false;
begin
  if auth.uid() is null or not public.is_active_member() then
    return jsonb_build_object('ok', false);
  end if;

  select coalesce(profiles.leaderboard_opt_out, false)
  into opted_out
  from public.profiles
  where profiles.id = auth.uid();

  result := (
    with scores as (
      select * from public.proof_member_scores()
    ),
    ranked as (
      select
        scores.member_id,
        (row_number() over (order by scores.score desc, scores.username asc))::integer as place
      from scores
      join public.profiles profiles on profiles.id = scores.member_id
      where scores.score > 0
        and coalesce(profiles.leaderboard_opt_out, false) = false
    ),
    mine as (
      select * from scores where scores.member_id = auth.uid()
    ),
    tg_row as (
      select
        case
          when readings.unit = 'mmol_l' then readings.value * 88.57
          else readings.value
        end as mg
      from public.readings
      where readings.member_id = auth.uid()
        and readings.metric = 'triglycerides'
        and readings.unit in ('mg_dl', 'mmol_l')
      order by readings.measured_at desc
      limit 1
    ),
    apob_row as (
      select readings.value as mg
      from public.readings
      where readings.member_id = auth.uid()
        and readings.metric::text = 'apob'
        and readings.unit = 'mg_dl'
      order by readings.measured_at desc
      limit 1
    )
    select jsonb_build_object(
      'ok', true,
      'rank', case
        when opted_out then null
        when mine.score > 0 then ranked.place
        else null
      end,
      'total', (select count(*)::integer from ranked),
      'score', coalesce(mine.score, 0),
      'completed', coalesce(mine.completed, 0),
      'bp140', coalesce(mine.bp in ('130', '140'), false),
      'bp130', coalesce(mine.bp = '130', false),
      'ldl100', coalesce(mine.ldl in ('55', '70', '100'), false),
      'ldl70', coalesce(mine.ldl in ('55', '70'), false),
      'ldl55', coalesce(mine.ldl = '55', false),
      'tg150', coalesce((select tg_row.mg < 150 from tg_row), false),
      'apob100', coalesce((select apob_row.mg < 100 from apob_row), false),
      'apob80', coalesce((select apob_row.mg < 80 from apob_row), false),
      'apob65', coalesce((select apob_row.mg < 65 from apob_row), false),
      'leaderboardOptOut', opted_out
    )
    from mine
    left join ranked on ranked.member_id = mine.member_id
  );

  return coalesce(result, jsonb_build_object('ok', false));
end;
$$;

revoke all on function public.proof_leaderboard() from public;
grant execute on function public.proof_leaderboard() to anon, authenticated;

revoke all on function public.my_proof_standing() from public;
grant execute on function public.my_proof_standing() to authenticated;

notify pgrst, 'reload schema';
