-- Logged-out Proof Board summary scores and Seasons list.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.
-- Does not grant readings, enrollments, season entries, or Proof Board detail pages.

grant execute on function public.review_catalog() to anon, authenticated;
grant execute on function public.proof_leaderboard() to anon, authenticated;

grant select on table public.seasons to anon;
grant select on table public.season_config to anon;

drop policy if exists seasons_select_public on public.seasons;
create policy seasons_select_public on public.seasons
  for select to anon
  using (true);

drop policy if exists season_config_select_public on public.season_config;
create policy season_config_select_public on public.season_config
  for select to anon
  using (true);

notify pgrst, 'reload schema';
