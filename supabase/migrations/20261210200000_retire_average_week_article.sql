-- Testing project id starts with mwxc and ends with kiyv.
-- Removes the averaging Learn article. Paste into the SQL editor; do not apply from the app.

delete from public.articles
where slug = 'how-to-average-a-week-of-blood-pressure-readings';
