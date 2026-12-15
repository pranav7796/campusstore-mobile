# Follow-up: "Automatically expose new tables" turned off (2026-12-15)

Done by Claude at Pranav's request, in the Supabase dashboard: Integrations → Data API → Settings → toggle off → Save.
Screenshot: `03-auto-expose-off.jpg`.

## Default privileges for future tables created by `postgres` in `public` (query in `database/tests/follow-up-checks.sql`)
| object | before | after |
|---|---|---|
| tables (`r`) | `anon=arwdDxtm`, `authenticated=arwdDxtm` (every privilege) | `anon=Dxtm`, `authenticated=Dxtm` (no SELECT/INSERT/UPDATE) |
| functions (`f`) | `anon=X`, `authenticated=X` | only `postgres=X` |
| sequences (`S`) | `anon=rwU` | `anon=w` |

Defaults owned by `supabase_admin` are unchanged (that's Supabase's internal role). The setting only affects **new** tables;
our explicit A8 grants on `category` and `products` are untouched.

## Re-check with the publishable key after the change (curl)
- `GET /rest/v1/category?select=id,name&order=id` → HTTP 200, 6 categories
- `GET /rest/v1/products?select=id&category_id=eq.4` → HTTP 200, ids 5, 6, 7, 38
- `PATCH /rest/v1/products?id=eq.12` body `{"price":1}` → HTTP 401, `42501 permission denied for table products` (price unchanged)
