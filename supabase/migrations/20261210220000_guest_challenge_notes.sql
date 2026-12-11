-- Logged-out visitors can read community notes on live/unlisted challenges.
-- They still cannot post, reply, vote, edit, delete, or report.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

create or replace function public.list_public_challenge_posts(p_mission_id uuid)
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

  if not exists (
    select 1
    from public.missions
    where id = p_mission_id
      and status in ('live', 'unlisted')
  ) then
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
      'mine', false,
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
      'vote', 0,
      'helpful', (
        select count(*)::integer
        from public.challenge_post_votes votes
        where votes.post_id = posts.id
          and votes.vote = 1
      ),
      'voted', false,
      'reported', false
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

revoke all on function public.list_public_challenge_posts(uuid) from public;
grant execute on function public.list_public_challenge_posts(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
