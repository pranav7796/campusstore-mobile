-- CampusStore — Assignment 8: verification and is_available test
-- Run after database/permissions.sql. Results: docs/evidence/assignment-8/README.md

-- Existing policies (checked BEFORE permissions.sql was applied: result was [] so no duplicates)
select tablename, policyname, cmd, roles, qual from pg_policies where schemaname = 'public' order by 1;

-- Privileges actually held by the API roles
select grantee, table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated')
group by 1, 2 order by 2, 1;

-- Same thing asked another way: can each role SELECT / INSERT / UPDATE / DELETE?
select r.rolname, t.tbl,
       has_table_privilege(r.rolname, t.tbl, 'SELECT') as can_select,
       has_table_privilege(r.rolname, t.tbl, 'INSERT') as can_insert,
       has_table_privilege(r.rolname, t.tbl, 'UPDATE') as can_update,
       has_table_privilege(r.rolname, t.tbl, 'DELETE') as can_delete
from (values ('anon'), ('authenticated')) r(rolname)
cross join (values ('public.category'), ('public.products')) t(tbl)
order by 2, 1;

-- RLS still on
select relname as table_name, relrowsecurity as rls_enabled
from pg_class where oid in ('public.category'::regclass, 'public.products'::regclass);

-- is_available demo: hide one product, read it through the API (curl), then restore it.
update public.products set is_available = false where id = 16 returning id, name, is_available;
-- (curl GET products?id=eq.16 now returns [])
update public.products set is_available = true where id = 16 returning id, name, is_available;
-- (curl GET products?id=eq.16 returns the row again)

-- After the guest write tests: values unchanged
select id, name, price, is_available from public.products where id in (12, 16) order by id;
