-- CampusStore — Assignment 6: controlled constraint tests
-- Run against the empty schema, one statement at a time. Statements marked
-- "EXPECT ERROR" must be rejected. Test rows are deleted at the end, so the
-- tables are empty again afterwards. Results: docs/evidence/assignment-6/query-results.md

-- Structure checks (read-only)
select table_name, column_name, data_type, is_nullable, column_default, is_identity, identity_generation
from information_schema.columns
where table_schema = 'public' and table_name in ('category', 'products')
order by table_name, ordinal_position;

select conrelid::regclass as table_name, conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid in ('public.category'::regclass, 'public.products'::regclass)
order by 1, 2;

select relname as table_name, relrowsecurity as rls_enabled
from pg_class where oid in ('public.category'::regclass, 'public.products'::regclass);

select grantee, table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and table_name in ('category', 'products')
  and grantee in ('anon', 'authenticated');

-- T1: a new row receives a generated id
insert into public.category (name, image)
values ('A6 Test Category', 'https://placehold.co/400x300/png?text=Test')
returning id, name, created_at;

-- T2 EXPECT ERROR: negative price (check constraint)
insert into public.products (name, image, quantity, price, category_id)
values ('Negative Price Test', 'https://placehold.co/400', '1 unit', -5, 1);

-- T3 EXPECT ERROR: category that does not exist (foreign key)
insert into public.products (name, image, quantity, price, category_id)
values ('Orphan Product Test', 'https://placehold.co/400', '1 unit', 10, 999999);

-- T4 EXPECT ERROR: null category name (not null)
insert into public.category (name, image) values (null, 'https://placehold.co/400');

-- T5 EXPECT ERROR: product without a category (not null)
insert into public.products (name, image, quantity, price, category_id)
values ('No Category Test', 'https://placehold.co/400', '1 unit', 10, null);

-- T6 EXPECT ERROR: duplicate category name (unique)
insert into public.category (name, image) values ('A6 Test Category', 'https://placehold.co/400');

-- T7 EXPECT ERROR: typing an id by hand (identity is GENERATED ALWAYS)
insert into public.category (id, name, image) values (1, 'Manual ID Test', 'https://placehold.co/400');

-- T8: valid product, then EXPECT ERROR deleting its category (ON DELETE RESTRICT)
insert into public.products (name, image, quantity, price, category_id)
values ('A6 Test Product', 'https://placehold.co/400', '1 unit', 10, 1)
returning id, name, category_id;

delete from public.category where name = 'A6 Test Category';

-- Cleanup: child first, then parent
delete from public.products where name = 'A6 Test Product' returning id, name;
delete from public.category where name = 'A6 Test Category' returning id, name;

select (select count(*) from public.category) as categories,
       (select count(*) from public.products) as products;
