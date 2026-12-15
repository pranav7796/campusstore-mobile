-- CampusStore — Assignment 8: read-only public Data API
--
-- Three separate layers decide whether an API request works:
--   1. Table exposure  – is the schema/table reachable through the Data API at all?
--                        (public schema is exposed in Dashboard → Data API settings)
--   2. Privileges      – which OPERATIONS a role may run (SELECT / INSERT / UPDATE / DELETE).
--   3. RLS policies    – which ROWS a permitted operation may see or change.
-- A request needs all three. Here: SELECT is granted, writes are not, and the
-- read policies decide which rows are public.
--
-- Roles: "anon" = app users with only the publishable key; "authenticated" = signed-in users.

-- ---------------------------------------------------------------------------
-- Privileges: start from zero, then allow reading only.
-- ---------------------------------------------------------------------------
revoke all on table public.category from anon, authenticated;
revoke all on table public.products from anon, authenticated;

grant usage on schema public to anon, authenticated;

grant select on table public.category to anon, authenticated;
grant select on table public.products to anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS policies (RLS was enabled in schema.sql). Only SELECT policies exist,
-- so even if a write privilege were granted by mistake, RLS would still block it.
-- ---------------------------------------------------------------------------
create policy "Public can read categories"
  on public.category
  for select
  to anon, authenticated
  using (true);

-- Products: only rows switched on with is_available are public.
create policy "Public can read available products"
  on public.products
  for select
  to anon, authenticated
  using (is_available);

-- ---------------------------------------------------------------------------
-- Verification (read-only): run these to inspect what is actually in place.
-- ---------------------------------------------------------------------------
-- Privileges per role:
--   select grantee, table_name, privilege_type
--   from information_schema.role_table_grants
--   where table_schema = 'public' and table_name in ('category', 'products')
--     and grantee in ('anon', 'authenticated')
--   order by table_name, grantee, privilege_type;
--
-- RLS switched on?
--   select relname, relrowsecurity from pg_class
--   where relname in ('category', 'products');
--
-- Existing policies (check here before adding any, to avoid duplicates):
--   select tablename, policyname, cmd, roles, qual
--   from pg_policies where schemaname = 'public';
