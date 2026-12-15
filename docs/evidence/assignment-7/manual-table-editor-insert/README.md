# A7: manual Table Editor insertion

**Done on 2026-12-15 by Claude, at Pranav's request** ("try finishing the tasks yourself"), through the real Supabase dashboard
(Table Editor → products → Insert → Insert row) in Chrome. No SQL was used to insert this row.

| column | value entered |
|---|---|
| id | left empty → generated **38** |
| name | `Yellow Highlighter Set` |
| image | `https://placehold.co/400x400/2C3E66/FFD23F/png?text=Highlighters` |
| quantity | `Pack of 4` |
| price | `45` |
| category_id | `4` (Lecture Stationery) |
| stock | `60` |
| is_available | default `TRUE` |
| created_at | default `now()` |

## Screenshots (unedited)
- `01-insert-form-filled.jpg`: the insert form with name, image and quantity filled in.
- `02-insert-form-lower-fields.jpg`: price 45, category_id 4, stock 60, is_available TRUE (taken just after Save was clicked; the table behind already says 17 records).
- `03-row-38-saved.jpg`: the products table with row 38 "Yellow Highlighter Set", 17 records.
- `app/01-lecture-stationery-with-manual-row.png`: the app (Expo web, Playwright) opening Lecture Stationery: "4 items", the new card with ₹45 and its image. Checks are in `app/playwright-run.md`.

## Verification
SQL (`database/tests/follow-up-checks.sql`) returned the row with category "Lecture Stationery". Counts are now:
Lecture Stationery 4, Late-Night Snacks 3, Study Gear 3, Bottles & Sippers 3, Hostel Room Essentials 4, Lab Coats & Safety 0 (17 products).

Public API with the publishable key (curl):
```
GET /rest/v1/products?select=id,name,quantity,price,category_id&name=eq.Yellow%20Highlighter%20Set
[{"id":38,"name":"Yellow Highlighter Set","quantity":"Pack of 4","price":45.00,"category_id":4}]
HTTP 200
```

Note: the first two app captures showed an empty image box. placehold.co took about 4 s to generate this new image the first
time, and in one Chromium attempt it never responded. When it was fetched again it loaded in 0.1 s, and the third capture shows it.
That's a limit of the temporary placeholder host, not the app. Those failed captures were deleted and replaced, not edited.
