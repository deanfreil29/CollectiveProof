-- Notes can be edited or deleted by the author, voted up or down, and reported.
-- Three reports hide the note. Existing "helpful" marks become upvotes.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

alter type public.flag_target add value if not exists 'note';

create table if not exists public.challenge_post_votes (
  post_id uuid not null references public.challenge_posts (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  vote smallint not null,
  created_at timestamptz not null default now(),
  primary key (post_id, member_id),
  constraint challenge_post_votes_value check (vote in (-1, 1))
);

alter table public.challenge_post_votes enable row level security;

revoke all on table public.challenge_post_votes from anon, authenticated;
grant select on table public.challenge_post_votes to authenticated;

insert into public.challenge_post_votes (post_id, member_id, vote)
select helpful.post_id, helpful.member_id, 1
from public.challenge_post_helpful helpful
on conflict (post_id, member_id) do nothing;

create or replace function public.list_challenge_posts(p_mission_id uuid)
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
    select jsonb_agg(jsonb_build_object(
      'id', posts.id,
      'parentId', posts.parent_id,
      'kind', posts.kind,
      'body', posts.body,
      'createdAt', posts.created_at,
      'username', profiles.username,
      'mine', posts.member_id = uid,
      'up', (
        select count(*)::integer
        from public.challenge_post_votes votes
        where votes.post_id = posts.id
          and votes.vote = 1
      ),
      'down', (
        select count(*)::integer
        from public.challenge_post_votes votes
        where votes.post_id = posts.id
          and votes.vote = -1
      ),
      'vote', coalesce((
        select votes.vote
        from public.challenge_post_votes votes
        where votes.post_id = posts.id
          and votes.member_id = uid
      ), 0),
      'helpful', (
        select count(*)::integer
        from public.challenge_post_votes votes
        where votes.post_id = posts.id
          and votes.vote = 1
      ),
      'voted', exists (
        select 1
        from public.challenge_post_votes votes
        where votes.post_id = posts.id
          and votes.member_id = uid
          and votes.vote = 1
      ),
      'reported', exists (
        select 1
        from public.flags
        where flags.target_type = 'note'
          and flags.target_id = posts.id
          and flags.member_id = uid
      )
    ) order by posts.created_at asc)
    from public.challenge_posts posts
    join public.profiles on profiles.id = posts.member_id
    where posts.mission_id = p_mission_id
      and posts.hidden is not true
      and (
        posts.parent_id is null
        or exists (
          select 1
          from public.challenge_posts parent
          where parent.id = posts.parent_id
            and parent.hidden is not true
            and parent.parent_id is null
        )
      )
  ), '[]'::jsonb);
end;
$$;

create or replace function public.set_challenge_post_vote(p_post_id uuid, p_vote integer)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  owner uuid;
  up_count integer := 0;
  down_count integer := 0;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if p_vote is null or p_vote not in (-1, 0, 1) then
    return jsonb_build_object('ok', false, 'message', 'That vote does not look right.');
  end if;

  select member_id into owner
  from public.challenge_posts
  where id = p_post_id
    and hidden is not true;

  if owner is null then
    return jsonb_build_object('ok', false, 'message', 'That note is no longer available.');
  end if;

  if owner = uid then
    return jsonb_build_object('ok', false, 'message', 'You cannot vote on your own note.');
  end if;

  if p_vote = 0 then
    delete from public.challenge_post_votes
    where post_id = p_post_id
      and member_id = uid;
  else
    insert into public.challenge_post_votes (post_id, member_id, vote)
    values (p_post_id, uid, p_vote)
    on conflict (post_id, member_id) do update
    set vote = excluded.vote;
  end if;

  select count(*) filter (where vote = 1), count(*) filter (where vote = -1)
  into up_count, down_count
  from public.challenge_post_votes
  where post_id = p_post_id;

  return jsonb_build_object('ok', true, 'up', up_count, 'down', down_count, 'vote', p_vote);
end;
$$;

create or replace function public.update_challenge_post(p_post_id uuid, p_body text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  clean text := btrim(coalesce(p_body, ''));
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if char_length(clean) < 1 or char_length(clean) > 2000 then
    return jsonb_build_object('ok', false, 'message', 'Write a note between 1 and 2000 characters.');
  end if;

  update public.challenge_posts
  set body = clean
  where id = p_post_id
    and member_id = uid
    and hidden is not true;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That note is no longer available.');
  end if;

  return jsonb_build_object('ok', true, 'body', clean);
end;
$$;

create or replace function public.delete_challenge_post(p_post_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  delete from public.challenge_posts
  where id = p_post_id
    and member_id = uid;

  if not found then
    return jsonb_build_object('ok', false, 'message', 'That note is no longer available.');
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.report_challenge_post(p_post_id uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  owner uuid;
  reports integer := 0;
  clean text := left(btrim(coalesce(p_reason, '')), 280);
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  select member_id into owner
  from public.challenge_posts
  where id = p_post_id
    and hidden is not true;

  if owner is null then
    return jsonb_build_object('ok', false, 'message', 'That note is no longer available.');
  end if;

  if owner = uid then
    return jsonb_build_object('ok', false, 'message', 'You cannot report your own note.');
  end if;

  begin
    insert into public.flags (member_id, target_type, target_id, reason)
    values (uid, 'note', p_post_id, nullif(clean, ''));
  exception
    when unique_violation then
      return jsonb_build_object('ok', false, 'message', 'You already reported this note.');
  end;

  select count(*)::integer into reports
  from public.flags
  where target_type = 'note'
    and target_id = p_post_id;

  if reports >= 3 then
    update public.challenge_posts
    set hidden = true
    where id = p_post_id;
  end if;

  return jsonb_build_object('ok', true, 'hidden', reports >= 3);
end;
$$;

revoke all on function public.list_challenge_posts(uuid) from public;
revoke all on function public.set_challenge_post_vote(uuid, integer) from public;
revoke all on function public.update_challenge_post(uuid, text) from public;
revoke all on function public.delete_challenge_post(uuid) from public;
revoke all on function public.report_challenge_post(uuid, text) from public;
grant execute on function public.list_challenge_posts(uuid) to authenticated;
grant execute on function public.set_challenge_post_vote(uuid, integer) to authenticated;
grant execute on function public.update_challenge_post(uuid, text) to authenticated;
grant execute on function public.delete_challenge_post(uuid) to authenticated;
grant execute on function public.report_challenge_post(uuid, text) to authenticated;

create or replace function public.staff_flags()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'code', 'forbidden', 'message', 'This page is for reviewers.');
  end if;

  return jsonb_build_object(
    'ok', true,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'targetType', grouped.target_type,
        'targetId', grouped.target_id,
        'count', grouped.flag_count,
        'reasons', grouped.reasons,
        'title', coalesce(missions.name, events.name, left(ratings.review_text, 80), left(posts.body, 80), 'Item'),
        'author', coalesce(proposers.username, raters.username, suggesters.username, posters.username),
        'authorId', coalesce(missions.proposer_id, ratings.member_id, events.suggested_by, posts.member_id),
        'hidden', case
          when grouped.target_type = 'mission' then missions.status = 'hidden'
          when grouped.target_type = 'review' then coalesce(ratings.hidden, false)
          when grouped.target_type = 'event' then events.status = 'hidden'
          when grouped.target_type = 'note' then coalesce(posts.hidden, false)
          else false
        end
      ) order by grouped.flag_count desc)
      from (
        select
          flags.target_type,
          flags.target_id,
          count(*)::integer as flag_count,
          coalesce(jsonb_agg(flags.reason) filter (where flags.reason is not null), '[]'::jsonb) as reasons
        from public.flags
        group by flags.target_type, flags.target_id
      ) grouped
      left join public.missions
        on grouped.target_type = 'mission' and missions.id = grouped.target_id
      left join public.profiles proposers on proposers.id = missions.proposer_id
      left join public.ratings
        on grouped.target_type = 'review' and ratings.id = grouped.target_id
      left join public.profiles raters on raters.id = ratings.member_id
      left join public.events
        on grouped.target_type = 'event' and events.id = grouped.target_id
      left join public.profiles suggesters on suggesters.id = events.suggested_by
      left join public.challenge_posts posts
        on grouped.target_type = 'note' and posts.id = grouped.target_id
      left join public.profiles posters on posters.id = posts.member_id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.staff_flag(p_type text, p_id uuid, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  mission public.missions%rowtype;
  event public.events%rowtype;
begin
  if auth.uid() is null or not public.is_moderator() then
    return jsonb_build_object('ok', false, 'message', 'This page is for reviewers.');
  end if;

  if p_type not in ('mission', 'event', 'review', 'note') or p_id is null then
    return jsonb_build_object('ok', false, 'message', 'That item was not found.');
  end if;

  if p_action = 'hide' and p_type = 'mission' then
    select * into mission from public.missions where id = p_id;
    if not found then
      return jsonb_build_object('ok', false, 'message', 'That experiment was not found.');
    end if;
    if mission.status in ('live', 'unlisted', 'draft') then
      update public.missions
      set hidden_from = mission.status,
          status = 'hidden'
      where id = mission.id;
    end if;
  elsif p_action = 'restore' and p_type = 'mission' then
    update public.missions
    set status = coalesce(hidden_from, 'unlisted'::public.mission_status),
        hidden_from = null
    where id = p_id
      and status = 'hidden';
    delete from public.flags
    where target_type = 'mission' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'mission' then
    update public.missions
    set status = 'rejected',
        hidden_from = null,
        triage_reason = 'A reviewer removed this experiment.'
    where id = p_id;
    delete from public.flags
    where target_type = 'mission' and target_id = p_id;
  elsif p_action = 'hide' and p_type = 'review' then
    update public.ratings set hidden = true where id = p_id;
  elsif p_action = 'restore' and p_type = 'review' then
    update public.ratings
    set hidden = false,
        hold_reason = null
    where id = p_id;
    delete from public.flags
    where target_type = 'review' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'review' then
    update public.ratings
    set hidden = true,
        review_text = null,
        hold_reason = null
    where id = p_id;
    delete from public.flags
    where target_type = 'review' and target_id = p_id;
  elsif p_action = 'hide' and p_type = 'event' then
    select * into event from public.events where id = p_id;
    if found and event.status in ('live', 'pending_review') then
      update public.events
      set hidden_from = event.status,
          status = 'hidden'
      where id = event.id;
    end if;
  elsif p_action = 'restore' and p_type = 'event' then
    update public.events
    set status = coalesce(hidden_from, 'pending_review'::public.event_status),
        hidden_from = null
    where id = p_id
      and status = 'hidden';
    delete from public.flags
    where target_type = 'event' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'event' then
    update public.events
    set status = 'rejected',
        hidden_from = null
    where id = p_id;
    delete from public.flags
    where target_type = 'event' and target_id = p_id;
  elsif p_action = 'hide' and p_type = 'note' then
    update public.challenge_posts set hidden = true where id = p_id;
  elsif p_action = 'restore' and p_type = 'note' then
    update public.challenge_posts set hidden = false where id = p_id;
    delete from public.flags
    where target_type = 'note' and target_id = p_id;
  elsif p_action = 'remove' and p_type = 'note' then
    delete from public.challenge_posts where id = p_id;
    delete from public.flags
    where target_type = 'note' and target_id = p_id;
  else
    return jsonb_build_object('ok', false, 'message', 'Choose hide, restore, or remove.');
  end if;

  perform public.staff_audit(p_action || '_flagged', p_type, p_id, jsonb_build_object('action', p_action));
  return jsonb_build_object('ok', true);
end;
$$;

notify pgrst, 'reload schema';
