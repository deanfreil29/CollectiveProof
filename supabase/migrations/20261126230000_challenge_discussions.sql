-- Challenge discussions.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

create table if not exists public.challenge_posts (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  parent_id uuid references public.challenge_posts (id) on delete cascade,
  kind text not null default 'discussion',
  body text not null,
  created_at timestamptz not null default now(),
  hidden boolean not null default false,
  constraint challenge_posts_kind check (kind in ('discussion', 'question')),
  constraint challenge_posts_body check (char_length(btrim(body)) between 1 and 2000)
);

create table if not exists public.challenge_post_helpful (
  post_id uuid not null references public.challenge_posts (id) on delete cascade,
  member_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, member_id)
);

create index if not exists challenge_posts_mission_created
  on public.challenge_posts (mission_id, created_at desc);

alter table public.challenge_posts enable row level security;
alter table public.challenge_post_helpful enable row level security;

drop policy if exists challenge_posts_read on public.challenge_posts;
create policy challenge_posts_read on public.challenge_posts
for select to authenticated
using (hidden is not true and public.is_active_member());

drop policy if exists challenge_post_helpful_read on public.challenge_post_helpful;
create policy challenge_post_helpful_read on public.challenge_post_helpful
for select to authenticated
using (public.is_active_member());

revoke all on table public.challenge_posts from anon, authenticated;
revoke all on table public.challenge_post_helpful from anon, authenticated;
grant select on table public.challenge_posts to authenticated;
grant select on table public.challenge_post_helpful to authenticated;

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
      'helpful', (
        select count(*)::integer
        from public.challenge_post_helpful helpful
        where helpful.post_id = posts.id
      ),
      'voted', exists (
        select 1
        from public.challenge_post_helpful helpful
        where helpful.post_id = posts.id
          and helpful.member_id = uid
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

create or replace function public.save_challenge_post(
  p_mission_id uuid,
  p_parent_id uuid,
  p_kind text,
  p_body text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  clean text := btrim(coalesce(p_body, ''));
  kind text := case when p_kind = 'question' then 'question' else 'discussion' end;
  created public.challenge_posts%rowtype;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if not exists (
    select 1 from public.missions
    where id = p_mission_id and status in ('live', 'unlisted')
  ) then
    return jsonb_build_object('ok', false, 'message', 'This challenge is not open for notes.');
  end if;

  if char_length(clean) < 1 or char_length(clean) > 2000 then
    return jsonb_build_object('ok', false, 'message', 'Write a note between 1 and 2000 characters.');
  end if;

  if p_parent_id is not null then
    if not exists (
      select 1 from public.challenge_posts
      where id = p_parent_id
        and mission_id = p_mission_id
        and parent_id is null
        and hidden is not true
    ) then
      return jsonb_build_object('ok', false, 'message', 'That note is no longer available.');
    end if;

    kind := 'discussion';
  end if;

  insert into public.challenge_posts (mission_id, member_id, parent_id, kind, body)
  values (p_mission_id, uid, p_parent_id, kind, clean)
  returning * into created;

  return jsonb_build_object('ok', true, 'id', created.id);
end;
$$;

create or replace function public.toggle_challenge_post_helpful(p_post_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  voted boolean := false;
  total integer := 0;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'message', 'Sign in to continue.');
  end if;

  if not exists (
    select 1 from public.challenge_posts
    where id = p_post_id and hidden is not true
  ) then
    return jsonb_build_object('ok', false, 'message', 'That note is no longer available.');
  end if;

  delete from public.challenge_post_helpful
  where post_id = p_post_id and member_id = uid;

  if found then
    voted := false;
  else
    insert into public.challenge_post_helpful (post_id, member_id)
    values (p_post_id, uid);
    voted := true;
  end if;

  select count(*)::integer into total
  from public.challenge_post_helpful
  where post_id = p_post_id;

  return jsonb_build_object('ok', true, 'helpful', total, 'voted', voted);
end;
$$;

revoke all on function public.list_challenge_posts(uuid) from public;
revoke all on function public.save_challenge_post(uuid, uuid, text, text) from public;
revoke all on function public.toggle_challenge_post_helpful(uuid) from public;
grant execute on function public.list_challenge_posts(uuid) to authenticated;
grant execute on function public.save_challenge_post(uuid, uuid, text, text) to authenticated;
grant execute on function public.toggle_challenge_post_helpful(uuid) to authenticated;

notify pgrst, 'reload schema';
