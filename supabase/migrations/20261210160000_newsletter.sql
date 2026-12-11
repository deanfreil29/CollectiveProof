-- Newsletter emails from logged-out Learn readers.
-- Paste this whole file into the testing project (id starts with mwxc and ends with kiyv).
-- If the editor shows a bar that says [1 line collapsed], click the arrow beside the line numbers so the script opens.
-- Click Run with nothing highlighted. Safe to re-run.
-- Members cannot read this table. Inserts go through subscribe_newsletter.

create table if not exists public.newsletter_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  article_slug text,
  created_at timestamptz not null default now(),
  constraint newsletter_signups_email_length check (char_length(email) between 3 and 254),
  constraint newsletter_signups_slug check (
    article_slug is null
    or article_slug ~ '^[a-z0-9][a-z0-9-]{0,78}$'
  )
);

create unique index if not exists newsletter_signups_email_key
  on public.newsletter_signups (email);

comment on table public.newsletter_signups is
  'Emails left on Learn articles by visitors without an account. Not shown in the app.';

alter table public.newsletter_signups enable row level security;

revoke all on table public.newsletter_signups from public, anon, authenticated;
grant select, insert, update, delete on table public.newsletter_signups to service_role;

create or replace function public.subscribe_newsletter(p_email text, p_source text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cleaned text := lower(btrim(coalesce(p_email, '')));
  source text := nullif(btrim(coalesce(p_source, '')), '');
begin
  if cleaned !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or char_length(cleaned) > 254 then
    return jsonb_build_object('ok', false, 'code', 'invalid', 'message', 'Enter a valid email address.');
  end if;

  if source is not null and source !~ '^[a-z0-9][a-z0-9-]{0,78}$' then
    source := null;
  end if;

  insert into public.newsletter_signups (email, article_slug)
  values (cleaned, source)
  on conflict (email) do nothing;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.subscribe_newsletter(text, text) from public;
grant execute on function public.subscribe_newsletter(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
