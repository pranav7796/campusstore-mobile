# Assignment 6 — database evidence

Project: `sadwhnrpvyobsfodpplt` (student development project). Run on 2026-12-15 via the Supabase MCP `execute_sql` / `apply_migration` tools.
The SQL is in [`database/schema.sql`](../../../database/schema.sql) and [`database/tests/a6-constraint-tests.sql`](../../../database/tests/a6-constraint-tests.sql).
The output below is copied from the real responses; long rows are reformatted as tables.

## 0. Project was empty before starting

`list_tables` on schema `public` returned `{"tables":[]}` and `list_migrations` returned `{"migrations":[]}`.

## 1. Schema applied

`apply_migration a6_campusstore_schema` → `{"success":true}` (run once only).

## 2. Columns

| table | column | type | nullable | default | identity |
|---|---|---|---|---|---|
| category | id | bigint | NO | – | ALWAYS |
| category | name | text | NO | – | – |
| category | image | text | NO | – | – |
| category | created_at | timestamptz | NO | now() | – |
| products | id | bigint | NO | – | ALWAYS |
| products | name | text | NO | – | – |
| products | image | text | NO | – | – |
| products | quantity | text | NO | – | – |
| products | price | numeric | NO | – | – |
| products | category_id | bigint | NO | – | – |
| products | stock | integer | NO | 0 | – |
| products | is_available | boolean | NO | true | – |
| products | created_at | timestamptz | NO | now() | – |

## 3. Constraints

| table | constraint | definition |
|---|---|---|
| category | category_name_key | UNIQUE (name) |
| category | category_pkey | PRIMARY KEY (id) |
| products | products_category_id_fkey | FOREIGN KEY (category_id) REFERENCES category(id) ON DELETE RESTRICT |
| products | products_category_id_name_key | UNIQUE (category_id, name) |
| products | products_pkey | PRIMARY KEY (id) |
| products | products_price_check | CHECK ((price >= (0)::numeric)) |
| products | products_stock_check | CHECK ((stock >= 0)) |

## 4. RLS and API privileges

```
[{"table_name":"category","rls_enabled":true},{"table_name":"products","rls_enabled":true}]
```
Privileges for `anon` / `authenticated` on both tables: `[]` (none — client access starts closed; A8 grants SELECT).

## 5. Controlled tests

| # | Test | Result (real database response) |
|---|---|---|
| T1 | Insert a category without an id | ✅ `[{"id":1,"name":"A6 Test Category","created_at":"2026-12-15 06:05:26.763189+00"}]` — id generated |
| T2 | Product with price `-5` | ✅ rejected: `ERROR: 23514: new row for relation "products" violates check constraint "products_price_check"` |
| T3 | Product with `category_id = 999999` | ✅ rejected: `ERROR: 23503: insert or update on table "products" violates foreign key constraint "products_category_id_fkey" — Key (category_id)=(999999) is not present in table "category".` |
| T4 | Category with `name = null` | ✅ rejected: `ERROR: 23502: null value in column "name" of relation "category" violates not-null constraint` |
| T5 | Product with `category_id = null` | ✅ rejected: `ERROR: 23502: null value in column "category_id" of relation "products" violates not-null constraint` |
| T6 | Duplicate category name | ✅ rejected: `ERROR: 23505: duplicate key value violates unique constraint "category_name_key"` |
| T7 | Typing `id = 1` by hand | ✅ rejected: `ERROR: 428C9: cannot insert a non-DEFAULT value into column "id" — Column "id" is an identity column defined as GENERATED ALWAYS.` |
| T8a | Valid product in category 1 | ✅ `[{"id":4,"name":"A6 Test Product","category_id":1}]` |
| T8b | Delete category 1 while it has a product | ✅ rejected: `ERROR: 23503: update or delete on table "category" violates foreign key constraint "products_category_id_fkey" on table "products" — Key (id)=(1) is still referenced from table "products".` |
| Cleanup | Delete test product, then test category | ✅ `[{"id":4,"name":"A6 Test Product"}]`, `[{"id":1,"name":"A6 Test Category"}]` |
| After | Row counts | ✅ `[{"categories":0,"products":0}]` |

Note: failed inserts still use up identity numbers (product ids 1–3 were consumed by the failed T2, T3 and T5, and category id 2 by T4). That is normal Postgres behaviour,
and it is why `seed.sql` never assumes ids are 1, 2, 3 …

## 6. Screenshots and demo

- [`01-products-table-columns.jpg`](01-products-table-columns.jpg) — Supabase Table Editor: `products` columns (empty table, globe icon = exposed via Data API).
- [`02-products-sql-definition.jpg`](02-products-sql-definition.jpg) — Table Editor "Definition" view: keys, check constraints, FK `ON DELETE RESTRICT`, index.
- [`app-regression/`](app-regression/) — the A5 app still works on local arrays: screenshots, `demo.mp4` (47 s, Playwright on Expo web) and [`playwright-run.md`](app-regression/playwright-run.md) with 7 passing checks.
- `npx tsc --noEmit`: see [`typecheck.txt`](typecheck.txt).
