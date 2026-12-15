# Assignment 7 — seed and query evidence

Project `sadwhnrpvyobsfodpplt`, run on 2026-12-15 via Supabase MCP `execute_sql`. The SQL is in [`database/seed.sql`](../../../database/seed.sql) and [`database/queries.sql`](../../../database/queries.sql).
Every result below is the real database response, reformatted as a table.

## Seed (batch SQL insertion)

**Categories.** The insert `… on conflict (name) do nothing returning id, name` returned:

| id | name |
|---|---|
| 4 | Lecture Stationery |
| 5 | Late-Night Snacks |
| 6 | Study Gear |
| 7 | Bottles & Sippers |
| 8 | Hostel Room Essentials |
| 9 | Lab Coats & Safety |

The ids start at **4**, not 1, because the A6 constraint tests used up 1–3. This shows why the seed never assumes sequential ids:
each product resolves its `category_id` with `join public.category c on c.name = p.category_name`.

**Products:** 16 rows returned (ids 5–20). The full list is under Q1b.

**Re-run without duplicates:** the same two inserts were run a second time:
```
[{"categories_inserted_on_rerun":0}]
[{"products_inserted_on_rerun":0}]
```

**Manual Table Editor insertion:** left for Pranav. See [`docs/TODO-for-me.md`](../../TODO-for-me.md). The required counts (≥5 categories, ≥15 products) are already met without it.

**Referential integrity:**
```
select count(*) as orphan_products from public.products p left join public.category c on c.id = p.category_id where c.id is null;
[{"orphan_products":0}]
```

## Q1a. All categories
Same six rows as above.

## Q1b. All products

| id | name | quantity | price | category_id |
|---|---|---|---|---|
| 5 | Ruled Notebook for Lecture Notes | 180 pages | 85.00 | 4 |
| 6 | Colour Pencil Set for Engineering Drawing | Set of 12 | 120.00 | 4 |
| 7 | Spiral Sketch Pad | A4, 60 sheets | 150.00 | 4 |
| 8 | Masala Potato Chips | 90 g pack | 30.00 | 5 |
| 9 | Choco-Chip Cookies from the Canteen Bakery | Box of 6 | 60.00 | 5 |
| 10 | Roasted Peanut Chikki | 100 g bar | 25.00 | 5 |
| 11 | Exam Clipboard with Pad | 1 unit | 95.00 | 6 |
| 12 | Wireless Mouse for Library Laptops | 1 unit | 449.00 | 6 |
| 13 | Over-Ear Headphones | 1 unit | 899.00 | 6 |
| 14 | Insulated Steel Bottle | 750 ml | 349.00 | 7 |
| 15 | Packaged Drinking Water | 1 litre | 20.00 | 7 |
| 16 | Tritan Sipper with Straw | 600 ml | 249.00 | 7 |
| 17 | Wooden Study Stool | 1 unit | 799.00 | 8 |
| 18 | Canvas Laundry Tote | 1 bag | 199.00 | 8 |
| 19 | LED Study Desk Lamp | 1 unit | 649.00 | 8 |
| 20 | Foldable Clothes Drying Rack | 1 unit | 499.00 | 8 |

## Q2. Products in one category ("Study Gear", resolved by name)

| id | name | price |
|---|---|---|
| 11 | Exam Clipboard with Pad | 95.00 |
| 13 | Over-Ear Headphones | 899.00 |
| 12 | Wireless Mouse for Library Laptops | 449.00 |

## Q3. Case-insensitive partial name: `name ilike '%bottle%'`

| id | name | price |
|---|---|---|
| 14 | Insulated Steel Bottle | 349.00 |

The pattern is lower-case `bottle`, but it matched `Bottle` with a capital B, which shows ILIKE ignores case.

## Q4. Price below ₹100, cheapest first

| id | name | price |
|---|---|---|
| 15 | Packaged Drinking Water | 20.00 |
| 10 | Roasted Peanut Chikki | 25.00 |
| 8 | Masala Potato Chips | 30.00 |
| 9 | Choco-Chip Cookies from the Canteen Bakery | 60.00 |
| 5 | Ruled Notebook for Lecture Notes | 85.00 |
| 11 | Exam Clipboard with Pad | 95.00 |

## Q5. All products by ascending price

20.00 Packaged Drinking Water → 25.00 Roasted Peanut Chikki → 30.00 Masala Potato Chips → 60.00 Choco-Chip Cookies → 85.00 Ruled Notebook →
95.00 Exam Clipboard → 120.00 Colour Pencil Set → 150.00 Spiral Sketch Pad → 199.00 Canvas Laundry Tote → 249.00 Tritan Sipper →
349.00 Insulated Steel Bottle → 449.00 Wireless Mouse → 499.00 Foldable Clothes Drying Rack → 649.00 LED Study Desk Lamp →
799.00 Wooden Study Stool → 899.00 Over-Ear Headphones (16 rows).

## Q6. JOIN products → category name

| id | product | category | price |
|---|---|---|---|
| 14 | Insulated Steel Bottle | Bottles & Sippers | 349.00 |
| 15 | Packaged Drinking Water | Bottles & Sippers | 20.00 |
| 16 | Tritan Sipper with Straw | Bottles & Sippers | 249.00 |
| 18 | Canvas Laundry Tote | Hostel Room Essentials | 199.00 |
| 20 | Foldable Clothes Drying Rack | Hostel Room Essentials | 499.00 |
| 19 | LED Study Desk Lamp | Hostel Room Essentials | 649.00 |
| 17 | Wooden Study Stool | Hostel Room Essentials | 799.00 |
| 9 | Choco-Chip Cookies from the Canteen Bakery | Late-Night Snacks | 60.00 |
| 8 | Masala Potato Chips | Late-Night Snacks | 30.00 |
| 10 | Roasted Peanut Chikki | Late-Night Snacks | 25.00 |
| 6 | Colour Pencil Set for Engineering Drawing | Lecture Stationery | 120.00 |
| 5 | Ruled Notebook for Lecture Notes | Lecture Stationery | 85.00 |
| 7 | Spiral Sketch Pad | Lecture Stationery | 150.00 |
| 11 | Exam Clipboard with Pad | Study Gear | 95.00 |
| 13 | Over-Ear Headphones | Study Gear | 899.00 |
| 12 | Wireless Mouse for Library Laptops | Study Gear | 449.00 |

## Q7. Count per category, including empty ones (LEFT JOIN + GROUP BY)

| category | product_count |
|---|---|
| Bottles & Sippers | 3 |
| Hostel Room Essentials | 4 |
| Lab Coats & Safety | **0** |
| Late-Night Snacks | 3 |
| Lecture Stationery | 3 |
| Study Gear | 3 |

There are 6 categories and 16 products. Five categories are populated with at least 2 products each, and four have an odd count (3), for the A10 grid test.
"Lab Coats & Safety" (0 products) appears only because of the LEFT JOIN.

## Q8. Targeted image update

| step | result |
|---|---|
| Fingerprint of the other 15 rows, before | `[{"other_rows_fingerprint":"195190e0bca305c92362764813eb7102","other_rows":15}]` |
| Row before | `{"id":10,"name":"Roasted Peanut Chikki","image":"https://placehold.co/400x400/2C3E66/FFD23F/png?text=Peanut+Chikki"}` |
| `update … where name = 'Roasted Peanut Chikki' returning …` | `[{"id":10,"name":"Roasted Peanut Chikki","image":"https://placehold.co/400x400/1F7A4D/FFFFFF/png?text=Peanut+Chikki"}]` (1 row) |
| Verify the row | same new image URL |
| Fingerprint of the other 15 rows, after | `195190e0bca305c92362764813eb7102`, identical, so no other row changed |

The update is the exercise itself, so the new image was kept on purpose.

## Image URLs

All 22 image URLs (6 categories and 16 products) returned HTTP 200 with an image content type: [`image-url-check.txt`](image-url-check.txt).
The five `placehold.co` URLs are **temporary placeholders**, and are marked as such in `seed.sql`.

## Screenshots and demo

- [`01-category-table-seeded.jpg`](01-category-table-seeded.jpg): Table Editor, `category`, 6 records with ids 4–9.
- [`02-products-table-seeded.jpg`](02-products-table-seeded.jpg): Table Editor, `products`, 16 records with `category_id` links.
- [`app-regression/`](app-regression/): the app still works as in A5, with `demo.mp4` and 7/7 checks passing ([`playwright-run.md`](app-regression/playwright-run.md)).
- `npx tsc --noEmit`: [`typecheck.txt`](typecheck.txt) (exit 0).
