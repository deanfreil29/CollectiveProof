-- Settings: community-reading share, LDL retest email, username change.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter table public.profiles
  add column if not exists share_community_readings boolean not null default true;

alter table public.profiles
  add column if not exists ldl_retest_reminder boolean not null default true;

alter table public.profiles
  add column if not exists ldl_retest_reminded_on date;

comment on column public.profiles.share_community_readings is
  'When true, this member’s readings can count in unnamed community averages. Username is never attached.';

comment on column public.profiles.ldl_retest_reminder is
  'When true, we may email when an LDL or ApoB reading is about 90 days old.';

comment on column public.profiles.ldl_retest_reminded_on is
  'Local date of the last LDL retest reminder email. Null until one is sent.';

create or replace function public.set_share_community_readings(p_share boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  share boolean := coalesce(p_share, true);
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  update public.profiles
  set share_community_readings = share
  where id = uid;

  if share then
    update public.readings
    set keep_private = false,
        link_mode = case
          when readings.link_mode = 'private' then 'window'
          else readings.link_mode
        end
    where readings.member_id = uid;
  else
    update public.readings
    set keep_private = true,
        link_mode = 'private'
    where readings.member_id = uid;
  end if;

  return jsonb_build_object('ok', true, 'shareCommunityReadings', share);
end;
$$;

create or replace function public.set_ldl_retest_reminder(p_on boolean)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  wanted boolean := coalesce(p_on, true);
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  update public.profiles
  set ldl_retest_reminder = wanted
  where id = uid;

  return jsonb_build_object('ok', true, 'ldlRetestReminder', wanted);
end;
$$;

create or replace function public.change_username(p_username text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  uname text := nullif(btrim(coalesce(p_username, '')), '');
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if uname is null or uname !~ '^[A-Za-z0-9_]{3,20}$' then
    return jsonb_build_object(
      'ok', false,
      'code', 'invalid',
      'message', 'Use 3 to 20 letters, numbers, or underscores.'
    );
  end if;

  if exists (
    select 1
    from public.profiles
    where lower(profiles.username) = lower(uname)
      and profiles.id is distinct from uid
  ) then
    return jsonb_build_object('ok', false, 'code', 'taken', 'message', 'That username is taken.');
  end if;

  update public.profiles
  set username = uname
  where id = uid;

  return jsonb_build_object('ok', true, 'username', uname);
end;
$$;

create or replace function public.due_ldl_retests(p_local_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_local_date is null then
    return jsonb_build_object('ok', false, 'message', 'Missing local date.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'members', coalesce((
      select jsonb_agg(item order by item->>'memberId')
      from (
        select jsonb_build_object(
          'memberId', profiles.id,
          'email', users.email,
          'lastMeasuredOn', last_panel.measured_on
        ) as item
        from public.profiles
        join auth.users users on users.id = profiles.id
        join lateral (
          select (max(readings.measured_at) at time zone 'America/Los_Angeles')::date as measured_on
          from public.readings
          where readings.member_id = profiles.id
            and readings.metric::text in ('ldl', 'apob')
        ) last_panel on last_panel.measured_on is not null
        where coalesce(profiles.ldl_retest_reminder, true) = true
          and profiles.suspended_at is null
          and users.email is not null
          and last_panel.measured_on <= (p_local_date - 90)
          and (
            profiles.ldl_retest_reminded_on is null
            or profiles.ldl_retest_reminded_on <= (p_local_date - 90)
          )
      ) due
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.record_ldl_retest_reminder(p_member_id uuid, p_local_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_member_id is null or p_local_date is null then
    return jsonb_build_object('ok', false, 'message', 'Missing reminder target.');
  end if;

  update public.profiles
  set ldl_retest_reminded_on = p_local_date
  where id = p_member_id
    and coalesce(ldl_retest_reminder, true) = true;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.set_share_community_readings(boolean) from public;
revoke all on function public.set_ldl_retest_reminder(boolean) from public;
revoke all on function public.change_username(text) from public;
revoke all on function public.due_ldl_retests(date) from public, anon, authenticated;
revoke all on function public.record_ldl_retest_reminder(uuid, date) from public, anon, authenticated;

grant execute on function public.set_share_community_readings(boolean) to authenticated;
grant execute on function public.set_ldl_retest_reminder(boolean) to authenticated;
grant execute on function public.change_username(text) to authenticated;
grant execute on function public.due_ldl_retests(date) to service_role;
grant execute on function public.record_ldl_retest_reminder(uuid, date) to service_role;

notify pgrst, 'reload schema';
