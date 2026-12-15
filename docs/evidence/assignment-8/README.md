# Assignment 8 — secure, read-only Data API

Project `sadwhnrpvyobsfodpplt`, 2026-12-15. SQL: [`database/permissions.sql`](../../../database/permissions.sql) (applied once as the migration `a8_read_only_data_api`)
and [`database/tests/a8-permission-checks.sql`](../../../database/tests/a8-permission-checks.sql).

> **These are curl tests, not Postman.** The same requests are in the Postman collection
> [`CampusStore-A8.postman_collection.json`](CampusStore-A8.postman_collection.json), whose `baseUrl` and `publishableKey` variables are left blank.
> Running them in Postman and taking screenshots is on [Pranav's TODO list](../../TODO-for-me.md).

## 1. Project URL and keys

- **Project URL:** `https://sadwhnrpvyobsfodpplt.supabase.co` (from MCP `get_project_url`).
- **Publishable key:** `sb_publishable_…` (from MCP `get_publishable_keys`). It is stored only in the git-ignored `.env`, and every output here shows it as `{{publishableKey}}`.
- **Why the database password and the secret/service-role key never go in the client:** anything bundled into a mobile app can be extracted by anyone who downloads it.
  The publishable key only identifies the project and makes requests run as the low-privilege `anon` role, so what it can do is limited by the grants and RLS below.
  The **secret/service-role key bypasses RLS**, and the **database password** gives a direct Postgres login with full rights. Leaking either would let anyone change prices, delete products or read everything.
  Neither was used or printed at any point.

## 2. Privileges (what operations each role may run)

Existing policies were checked first: `select … from pg_policies where schemaname = 'public'` → `[]`, so there were none to duplicate.
`permissions.sql` then revokes **all** privileges from `anon` and `authenticated` and grants back **only SELECT**:

```
[{"grantee":"anon","table_name":"category","privileges":"SELECT"},
 {"grantee":"authenticated","table_name":"category","privileges":"SELECT"},
 {"grantee":"anon","table_name":"products","privileges":"SELECT"},
 {"grantee":"authenticated","table_name":"products","privileges":"SELECT"}]
```

| role | table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|---|
| anon | category | ✅ true | ❌ false | ❌ false | ❌ false |
| authenticated | category | ✅ true | ❌ false | ❌ false | ❌ false |
| anon | products | ✅ true | ❌ false | ❌ false | ❌ false |
| authenticated | products | ✅ true | ❌ false | ❌ false | ❌ false |

(The real output of `has_table_privilege(...)`.)

## 3. RLS (which rows)

```
[{"table_name":"category","rls_enabled":true},{"table_name":"products","rls_enabled":true}]

[{"tablename":"category","policyname":"Public can read categories","cmd":"SELECT","roles":"{anon,authenticated}","qual":"true"},
 {"tablename":"products","policyname":"Public can read available products","cmd":"SELECT","roles":"{anon,authenticated}","qual":"is_available"}]
```

There are only SELECT policies and no write policies. Products are visible only while `is_available` is true.

## 4. Requests and responses (curl)

Full redacted output: [`curl-output.txt`](curl-output.txt). The script is [`curl-tests.sh`](curl-tests.sh). It reads `.env` and never prints the key.

| # | Request (guest key) | HTTP | Result |
|---|---|---|---|
| 1 | GET all categories | 200 | 6 rows (ids 4–9) |
| 2 | GET all products | 200 | 16 rows |
| 3 | GET products `category_id=eq.6` | 200 | 3 Study Gear rows (11, 12, 13) |
| 4 | GET products `price=lt.100&order=price.asc` | 200 | 6 rows, 20.00 → 95.00 |
| 5 | GET product 12 before | 200 | price 449.00 |
| 6 | **PATCH product 12 `{"price":449}` (no-op)** | **401** | `{"code":"42501", … "message":"permission denied for table products"}` |
| 7 | POST new product | 401 | `42501 permission denied for table products` |
| 8 | DELETE product 12 | 401 | `42501 permission denied for table products` |
| 9 | GET product 12 after | 200 | price **449.00, unchanged** |
| 10 | GET with no apikey header | 401 | `No API key found in request` |

The database confirms the values are unchanged: `select id, name, price, is_available from products where id in (12, 16)` →
`[{"id":12,…,"price":"449.00","is_available":true},{"id":16,…,"price":"249.00","is_available":true}]`.

## 5. `is_available` demo ([`curl-is-available.txt`](curl-is-available.txt))

| step | action | API result for `products?id=eq.16` |
|---|---|---|
| A | SQL: `update products set is_available = false where id = 16` | `[]`, hidden from the public |
| B | SQL: `update products set is_available = true where id = 16` (restored) | `[{"id":16,"name":"Tritan Sipper with Straw","is_available":true}]` |

## 6. Exposure vs privileges vs policies

- **Table exposure:** can the Data API reach the table at all? The `public` schema is in the Data API's exposed schemas (screenshot 02).
  If a schema isn't exposed, the API returns "not found" no matter what grants exist.
- **Operation privileges (GRANT):** which **kinds of operation** a role may run on a table. `anon` has SELECT only, so PATCH/POST/DELETE fail with
  `42501 permission denied` before any row is even looked at. That's test 6.
- **Row policies (RLS):** for operations that are allowed, which **rows** are visible. SELECT is granted, but the products policy only lets
  rows with `is_available = true` through. That's test 5A: the same request returned `[]`.
- A request must pass all three layers. Here the layers back each other up: even if UPDATE were granted by mistake, there is no UPDATE policy, so RLS would still block it.

**Dashboard wording, checked honestly:** the Policies page labels both tables **"API DISABLED"** with "custom Data API permissions", and Data API settings show
"0 of 2 tables exposed". This appears to be the dashboard's label for tables that don't have the default full privileges. The curl and browser tests above
show that **reads do work** through the API (HTTP 200 with rows) and writes are denied, which is the intended read-only setup.
"Automatically expose new tables" is still **on** for the project. Turning it off is recommended in the TODO list; I didn't change that setting.

## 7. Screenshots and demo

- [`01-rls-policies.jpg`](01-rls-policies.jpg): Database → Policies, showing one SELECT policy per table for `anon, authenticated`.
- [`02-data-api-settings.jpg`](02-data-api-settings.jpg): Data API settings (exposed schemas).
- [`api-demo/`](api-demo/): a **39.8 s video** in Chromium against the live API (GET ×5, the denied PATCH, then the unchanged GET), plus screenshots and
  [`playwright-run.md`](api-demo/playwright-run.md) with 8 passing checks. The key was sent as a request header, so it never appears on screen or in a URL.
- No app changes in A8, and no mobile SDK yet. `npx tsc --noEmit`: [`typecheck.txt`](typecheck.txt).
