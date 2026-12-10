-- Saves the onboarding answers that are not focus or lab numbers.
-- complete_onboarding still stores the focus and starting readings.
-- If the member opts out of community stats, readings entered in this
-- session are marked private.
-- Paste this whole file once in the Supabase SQL editor (testing first).
-- Safe to re-run.

alter table public.profiles
  add column if not exists onboarding_answers jsonb;

comment on column public.profiles.onboarding_answers is
  'Goal, habits, safety notes, and the challenge plan from onboarding. Not shown publicly.';

create or replace function public.save_onboarding_answers(p_answers jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  share_results boolean;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Those answers could not be saved.');
  end if;

  if length(p_answers::text) > 8000 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Those answers could not be saved.');
  end if;

  update public.profiles
  set onboarding_answers = p_answers
  where id = uid;

  share_results := coalesce((p_answers ->> 'shareResults')::boolean, false);

  if not share_results then
    update public.readings
    set keep_private = true
    where member_id = uid
      and entered_at > now() - interval '10 minutes';
  end if;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.save_onboarding_answers(jsonb) from public;
grant execute on function public.save_onboarding_answers(jsonb) to authenticated;

notify pgrst, 'reload schema';
