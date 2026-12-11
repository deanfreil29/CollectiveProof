-- Tighten challenge-note tables so PostgREST can only see a member's own rows.
-- Community lists still go through security-definer RPCs.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.

drop policy if exists challenge_posts_read on public.challenge_posts;
create policy challenge_posts_read on public.challenge_posts
  for select to authenticated
  using (member_id = auth.uid());

drop policy if exists challenge_post_helpful_read on public.challenge_post_helpful;
create policy challenge_post_helpful_read on public.challenge_post_helpful
  for select to authenticated
  using (member_id = auth.uid());

drop policy if exists challenge_post_votes_own on public.challenge_post_votes;
create policy challenge_post_votes_own on public.challenge_post_votes
  for select to authenticated
  using (member_id = auth.uid());

notify pgrst, 'reload schema';
