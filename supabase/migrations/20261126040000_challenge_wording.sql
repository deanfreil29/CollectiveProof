-- Rename stored draft copy from mission to challenge.
-- how_it_works is jsonb, so compare and replace it as text.
update public.missions
set instructions = replace(instructions, 'This mission', 'This challenge')
where instructions like '%This mission%';

update public.missions
set how_it_works = replace(how_it_works::text, 'This mission', 'This challenge')::jsonb
where how_it_works::text like '%This mission%';
