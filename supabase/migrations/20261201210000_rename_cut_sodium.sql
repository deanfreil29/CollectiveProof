-- Rename the sodium challenge. The slug stays cut-sodium so existing links keep working.
-- Safe to re-run.

update public.missions
set name = 'Reduce Sodium'
where slug = 'cut-sodium'
  and name = 'Cut Sodium';
