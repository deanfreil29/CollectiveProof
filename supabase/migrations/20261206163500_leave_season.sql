-- Leave a season so the member can sign up again.
-- Deletes that member's entries for one season. Logged readings stay in readings.
-- Linked season rows (labs tied to the entry, medication answers, notices) go with the entry.
-- Blocked once official results are posted.
-- Safe to re-run.

create or replace function public.leave_season(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  uid uuid := auth.uid();
  season public.seasons%rowtype;
  removed integer := 0;
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'code', 'unauthenticated', 'message', 'Sign in to continue.');
  end if;

  select * into season from public.seasons where slug = p_slug;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That season is not on the list.');
  end if;

  if (timezone('America/Los_Angeles', now()))::date >= season.official_results_on then
    return jsonb_build_object(
      'ok', false,
      'code', 'results_posted',
      'message', 'Official results are posted, so this season can no longer be left.'
    );
  end if;

  delete from public.season_entries
  where season_id = season.id
    and user_id = uid;

  get diagnostics removed = row_count;

  if removed = 0 then
    return jsonb_build_object('ok', false, 'code', 'not_entered', 'message', 'You are not entered in this season.');
  end if;

  return jsonb_build_object('ok', true, 'removed', removed);
end;
$fn$;

revoke all on function public.leave_season(text) from public, anon;
grant execute on function public.leave_season(text) to authenticated, service_role;

notify pgrst, 'reload schema';
