-- Run this once in the testing project, because the first SQL file
-- already ran there before this grant existed. Safe to run again.
-- The live project can skip this if its first SQL run is the updated
-- 20261123160000_foundation.sql.

grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

notify pgrst, 'reload schema';
