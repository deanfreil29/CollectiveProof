-- Review queue: show each proposal's reasoning, cited sources, and conditions.
-- Proposals now all wait for an admin; there is no automatic approval.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.

create or replace function public.staff_queue()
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
    'experiments', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', missions.id,
        'name', missions.name,
        'slug', missions.slug,
        'what', missions.instructions,
        'amount', missions.amount_note,
        'days', missions.duration_days,
        'target', missions.target_metric,
        'source', missions.idea_source,
        'lane', missions.triage_lane,
        'reason', missions.triage_reason,
        'reasoning', missions.science_note,
        'sources', coalesce(missions.sources, '[]'::jsonb),
        'conditions', public.condition_slugs(missions.id),
        'proposer', profiles.username,
        'createdAt', missions.created_at
      ) order by missions.created_at)
      from public.missions
      join public.profiles on profiles.id = missions.proposer_id
      where missions.type = 'community'
        and missions.status = 'draft'
    ), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', events.id,
        'name', events.name,
        'startsAt', events.starts_at,
        'officialUrl', events.official_url,
        'status', events.status,
        'note', events.staff_note
      ) order by events.starts_at)
      from public.events
      where events.status = 'pending_review'
        or (events.status = 'live' and nullif(btrim(events.official_url), '') is null)
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ratings.id,
        'text', ratings.review_text,
        'stars', ratings.stars,
        'username', profiles.username,
        'reason', ratings.hold_reason,
        'createdAt', ratings.created_at,
        'targetName', coalesce(missions.name, review_items.name, 'Rating')
      ) order by ratings.created_at)
      from public.ratings
      join public.profiles on profiles.id = ratings.member_id
      left join public.enrollments on enrollments.id = ratings.enrollment_id
      left join public.missions on missions.id = enrollments.mission_id
      left join public.review_items on review_items.id = ratings.review_item_id
      where ratings.hidden is true
        and ratings.hold_reason is not null
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.staff_queue() from public, anon, authenticated;
grant execute on function public.staff_queue() to authenticated;

notify pgrst, 'reload schema';
