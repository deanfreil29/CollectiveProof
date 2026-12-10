-- Your ranking badges: add TG < 150, ApoB < 100, ApoB < 80 and ApoB < 65.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv),
-- click Run with nothing highlighted, then the live project. Safe to re-run.
-- Badges only. Scores and the Proof Board are unchanged.
-- Each badge uses the member's latest reading of that metric.
-- mmol/L triglycerides are multiplied by 88.57 to get mg/dL.
-- ApoB is compared as text so this file runs before or after 20261204040000_apob_readings.sql,
-- which adds the 'apob' metric. ApoB is mg/dL only.

create or replace function public.my_proof_standing()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if auth.uid() is null or not public.is_active_member() then
    return jsonb_build_object('ok', false);
  end if;

  result := (
    with scores as (
      select * from public.proof_member_scores()
    ),
    ranked as (
      select
        scores.member_id,
        (row_number() over (order by scores.score desc, scores.username asc))::integer as place
      from scores
      where scores.score > 0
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
      'rank', case when mine.score > 0 then ranked.place else null end,
      'total', (select count(*)::integer from scores where scores.score > 0),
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
      'apob65', coalesce((select apob_row.mg < 65 from apob_row), false)
    )
    from mine
    left join ranked on ranked.member_id = mine.member_id
  );

  return coalesce(result, jsonb_build_object('ok', false));
end;
$$;

revoke all on function public.my_proof_standing() from public;
grant execute on function public.my_proof_standing() to authenticated;

notify pgrst, 'reload schema';
