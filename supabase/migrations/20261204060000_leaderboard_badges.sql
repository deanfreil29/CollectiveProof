-- Proof Board leader board: return the same badges as Your ranking on the dashboard
-- (completed challenges, TG < 150, ApoB < 100, ApoB < 80, ApoB < 65) alongside the BP and LDL tiers.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.
-- Scores and ranks are unchanged. Raw readings are still never returned, only pass/fail badges.
-- Each badge uses the member's latest reading of that metric. mmol/L triglycerides x 88.57 = mg/dL.
-- ApoB is compared as text so this file runs before or after 20261204040000_apob_readings.sql.

create or replace function public.proof_leaderboard()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_active_member() then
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

revoke all on function public.proof_leaderboard() from public;
grant execute on function public.proof_leaderboard() to authenticated;

notify pgrst, 'reload schema';
