# Assignment 10 — live product catalogue

Tested 2026-12-15 on **Expo web** (Chromium via Playwright, phone viewport 390×844), against the real Supabase project. No Android emulator was available.

## What changed

| File | Change |
|---|---|
| [`src/types/product.ts`](../../../src/types/product.ts) | `ProductRow` (database shape) and `Product` (app shape) with `category_id`. `toProduct()` turns ids into strings and `price` into a number. |
| [`src/app/category/[id].tsx`](../../../src/app/category/[id].tsx) | `Promise.all` runs `category.eq('id').maybeSingle()` and `products.eq('category_id')` together. The effect depends on `[id]`. `forId` plus an `isActive` guard handle stale responses. There are four states, and a layout-only spacer for odd counts. |
| [`src/components/ProductCard.tsx`](../../../src/components/ProductCard.tsx) | Now imports `Product` from `@/types/product`. The UI is unchanged. |
| `src/data/categories.ts`, `src/data/products.ts` | **Deleted.** `grep` finds no remaining imports and no `categoryId` ([`typecheck-and-lint.txt`](typecheck-and-lint.txt)). |

## Results

### Live catalogue ([`live-demo/`](live-demo/), video 51 s) — 28/28 checks passed
- Each category screen made exactly two requests:
  `category?select=id,name,image&id=eq.N` (maybeSingle) and `products?select=id,name,image,category_id,quantity,price&category_id=eq.N&order=id.asc`.
  The filtering happens **on the server**.
- For Lecture Stationery (4), Hostel Room Essentials (8) and Study Gear (6), the test fetched that category's products straight from the API and checked that the
  header count matched and every one of those products was on screen. Snacks (5) and Bottles (7) were checked separately in [`other-categories/`](other-categories/)
  (3 items each, with no product from another category).
- **Switching categories:** after Back from Lecture Stationery and opening Hostel, none of the stationery products were visible.
- **Odd count (3):** card widths measured **170 / 170 / 170 px**. The header says "3 items", so the spacer isn't counted ([screenshot](live-demo/01-odd-count-equal-width.png)).
- **Valid empty category** (Lab Coats & Safety, id 9): "0 items available on campus" plus "Nothing on the shelf yet" ([screenshot](live-demo/03-valid-empty-category.png)).
- **Unknown numeric id** `/category/999`: "Category not found" ([screenshot](live-demo/04-unknown-id-999.png)). The non-numeric id `/category/abc` also shows "Category not found", and no request is sent.
- Home search preview, Back to Home and the Explore tab all work.
- ADD was clicked, but `Alert.alert` does nothing on web, so no dialog appeared. That check is in [TODO-for-me.md](../../TODO-for-me.md).

### Loading, error and network states ([`states/`](states/), video 26 s) — 7/7 checks passed
These used **controlled responses** (Playwright interception); the app code was unchanged.

| state | how it was produced | result |
|---|---|---|
| Loading | products request held for 4 s | "Loading products…" ([01](states/01-category-loading.png)) |
| Request error | products response HTTP 500 | "Something went wrong: Could not load this category: Simulated server error (Playwright test)". This is **not** "not found" and **not** the empty shelf ([02](states/02-category-request-error.png)) |
| Network failure | all API requests aborted | "Something went wrong", shown after supabase-js finished retrying ([03](states/03-category-network-error.png)) |
| Recovery | interception removed and page reloaded | products shown again |

### Database changes shown after reopening ([`db-changes/`](db-changes/))
SQL: [`database/tests/a10-live-update-tests.sql`](../../../database/tests/a10-live-update-tests.sql), run with Supabase MCP.

| step | SQL result | app after reopening `/category/6` |
|---|---|---|
| 1 | `update products set price = 479 where id = 12` → `{"id":12,"price":"479.00"}` | **₹479** shown, ₹449 gone ([screenshot](db-changes/1-price-updated/01-price-updated-479.png)) |
| – | restored: `price = 449` → `{"id":12,"price":"449.00"}` | |
| 2 | inserted "A10 Test Pencil Pouch" in Study Gear (resolved by name) → `{"id":37,…,"category_id":6}` | **4 items**, including the pouch ([screenshot](db-changes/2-product-inserted/01-new-product-visible.png)) |
| – | deleted the test product → `{"id":37,"name":"A10 Test Pencil Pouch"}` | **3 items**, no pouch ([screenshot](db-changes/3-after-cleanup/01-after-cleanup.png)) |

**What went wrong along the way:** the first delete call needed a confirmation in the Supabase tool. It expired unanswered after 10 minutes,
so the product was still there and the first "after cleanup" check **failed** (it showed 4 items). The delete was run again and succeeded,
and the check was rerun and passed. The failed run's output was replaced.

**Final database state:** Lecture Stationery 3, Late-Night Snacks 3, Study Gear 3, Bottles & Sippers 3, Hostel Room Essentials 4,
Lab Coats & Safety 0. That's 16 products with 0 hidden, the same as after the A7 seed. (Product id 37 for the test row shows that identity numbers
were used up by the earlier seed re-run test. That is expected, and the app doesn't depend on it.)

**Earlier failure, kept for honesty:** the first A10 demo ran against an Expo server started in CI mode, which doesn't watch files. It was still
serving the A9 bundle, so no product request was made and the run aborted. The server was restarted with `--clear` and every A10 run above used the new bundle.

### Static checks
[`typecheck-and-lint.txt`](typecheck-and-lint.txt): `npx tsc --noEmit` exit 0, `npx expo lint` exit 0, and no imports of the deleted data files remain.
One lint error was fixed during development: React's `set-state-in-effect` rule rejected resetting state at the top of the effect, which led to the `forId` design.

## Known limitations
- Images are hot-linked from Unsplash and placehold.co. Offline, or where those hosts are blocked, cards show the lettered fallback. All 22 URLs returned HTTP 200 on 2026-12-15 ([A7 check](../assignment-7/image-url-check.txt)).
- Only tested on Expo web. Phone and emulator testing, including the ADD alert, is on the TODO list.
- On web the tab switcher is drawn over the top of the header. This was already the case in A5, and native platforms show a bottom tab bar.
