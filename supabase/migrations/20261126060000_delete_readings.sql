-- Members can remove a number they logged.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- Click Run with nothing highlighted.

create or replace function public.delete_readings(p_ids uuid[])
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  removed integer := 0;
begin
  if uid is null or not public.is_active_member() then
    return jsonb_build_object('ok', false, 'code', 'unauthorized', 'message', 'Sign in to continue.');
  end if;

  if coalesce(array_length(p_ids, 1), 0) < 1 or array_length(p_ids, 1) > 8 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Choose an entry to delete.');
  end if;

  delete from public.readings
  where readings.id = any (p_ids)
    and readings.member_id = uid;

  get diagnostics removed = row_count;

  if removed = 0 then
    return jsonb_build_object('ok', false, 'code', 'missing', 'message', 'That entry is already gone.');
  end if;

  return jsonb_build_object('ok', true, 'deleted', removed);
end;
$$;

revoke all on function public.delete_readings(uuid[]) from public;
grant execute on function public.delete_readings(uuid[]) to authenticated;

notify pgrst, 'reload schema';
