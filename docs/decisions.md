# Decisions log (Week 3, Assignments 6–10)

Decisions made while building A6–A10 unattended. Each line says what was decided and why.

## Setup
- **Supabase CLI** was installed as a dev dependency (`supabase` in `devDependencies`) and `supabase init` was run, which created `supabase/config.jsonc` (no secrets in it). It is not used by the app at runtime; all SQL was run through the Supabase MCP tools, as instructed.
- **The brief was saved as [`docs/week3-brief.md`](week3-brief.md)**, because no `week3-brief.md` file existed in the repo. It is copied from the text pasted into the chat.
- **GitHub:** the repo `pranav7796/campusstore-mobile` has been renamed to `pranav7796/react-native-assignments`, and the old URL redirects. The `origin` remote was updated to the new URL. Pushes are normal fast-forwards; nothing is force-pushed.
- **No Android emulator** was installed (`adb` not found), so the app was tested on **Expo web** with Playwright in a temp folder outside the repo.
- **Database screenshots** come from the real Supabase dashboard, opened in the logged-in Chrome browser.

## A6 — schema
- **`bigint generated always as identity`** for both ids. "Always" means ids can't be typed by hand, which test T7 proves.
- **`price numeric(10,2)`** stores exact money values in rupees and paise, with `check (price >= 0)`.
- **`quantity text`**, because pack sizes mix numbers and words ("750 ml", "Box of 6").
- **The optional `stock` and `is_available` columns were added.** `stock` defaults to 0 with a `>= 0` check, and `is_available` defaults to true. `is_available` lets A8 show that a hidden product disappears from public reads without deleting it.
- **`unique (category_id, name)` on products**, so running the seed twice can never duplicate a product (`on conflict do nothing`).
- **An index on `products.category_id`**, because the app filters products by category on every category screen.
- **In A6, all privileges were revoked from `anon` and `authenticated`**, so nothing is exposed until A8 grants exactly SELECT. This follows "prefer explicit table exposure".
- **The schema was applied once as the migration `a6_campusstore_schema`.** `schema.sql` is deliberately not re-runnable, so tables can't be created twice.
- **Constraint tests created temporary rows** ("A6 Test Category", "A6 Test Product"). These were deleted afterwards, and both tables were back at 0 rows.

## A7 — seed and queries
- **6 categories / 16 products**, keeping the A5 catalogue and adding 4 products with temporary `placehold.co` images. The A5 Unsplash photos weren't changed.
- **"Lab Coats & Safety" stays empty** on purpose. It is the "valid empty category" for the A10 empty state, so no temporary test category is needed.
- **Categories are resolved by name in the product insert**, not by id. The real ids started at 4, which proves the point.
- **The seed is idempotent** (`on conflict do nothing`). A re-run inserted 0 rows.
- **The Q8 image update on "Roasted Peanut Chikki" was kept**, because it is the exercise itself, not a temporary test. An md5 fingerprint of the other 15 rows before and after shows nothing else changed.
- **The manual Table Editor row ("Yellow Highlighter Set") is left for Pranav**, as instructed. All required counts are met without it.
- **ILIKE example: `'%bottle%'`.** The lower-case pattern matching "Bottle" shows case-insensitivity.

## A8 — read-only Data API
- **Revoke all, then grant SELECT only** (as instructed), for both `anon` and `authenticated`.
- **The products policy uses `using (is_available)`**, so the brief's "expose only available products" rule is enforced by the database, not the app.
- **Existing policies were checked first** (`pg_policies` returned `[]`), so no duplicate policies were created.
- **API tests used curl rather than Postman**, because Postman isn't installed. The same requests were exported as a Postman collection with blank variables, and running it in Postman is on the TODO list.
- **The video demo** opens the live REST URLs in Chromium with the key sent as a header (`extraHTTPHeaders`), so the key never shows on screen. The PATCH was sent with `fetch()` from the page, and its real response text was printed on the page.
- **The `is_available` test used product 16** and was restored to `true` straight away (checked afterwards).
- **The publishable key was written to `.env`**, which is git-ignored (checked with `git check-ignore`). Every evidence file was grepped for the key before committing.
- **The "Automatically expose new tables" project setting was left unchanged**, with a recommendation to turn it off in TODO-for-me.md. Changing project settings wasn't part of the task.

## A9 — SDK and live Home categories
- **Only `@supabase/supabase-js` was added.** It was installed with `npx expo install`. `expo-sqlite`, which the Expo/Supabase guide uses to store login sessions, was **not** added, because the app has no login. The client sets `persistSession: false`, `autoRefreshToken: false` and `detectSessionInUrl: false`. No URL polyfill is needed: the Expo docs (SDK 58) say Expo already provides `URL`.
- **Variable names are `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY`**, as in the brief. The Expo guide uses `…_PUBLISHABLE_KEY`, but the brief wins. They are read as `process.env.NAME`, because Expo only inlines that exact form.
- **When config is missing**, `supabase` is `null` and a message is exported instead of throwing, so importing the module can never crash the app.
- **`utils/supabase.ts` is at the repo root**, as the brief's tree requires. It is imported with a relative path (`../../../utils/supabase`) rather than adding a new tsconfig alias, to keep things simple.
- **Stale-response guard:** a local `isActive` flag set to false in the effect cleanup. It's simpler for a student to explain than AbortController.
- **Errors:** both Supabase's `{ error }` result and a thrown exception are handled (try/catch).
- **The A9 checkpoint keeps the local products.** Local category ids were changed to the real database ids (4–9), as the brief suggests ("align temporary local records with the seeded IDs").
- **Empty, error and loading states were tested with Playwright network interception** (controlled responses). Missing config was tested with a separate `expo export` built with `EXPO_NO_DOTENV=1`. A plain second dev server didn't work, because Metro's shared cache kept the inlined values.
- **The database rename test** used category 7 and was restored straight away.
- **Known web-only quirk (not changed):** `NativeTabs` draws a tab pill over the header on web. It was already in A5 and doesn't happen on native.

## A10 — live product catalogue
- **`Promise.all`** runs the category query (`maybeSingle`) and the products query (`eq('category_id', id)`) together, because neither depends on the other.
- **Stale data guard:** each result stores the id it was loaded for (`forId`). If that doesn't match the current route id, the screen shows "loading". This replaced resetting state at the top of the effect, which the project's React lint rule (`react-hooks/set-state-in-effect`) rejects. `isActive` still ignores responses that arrive after cleanup.
- **Non-numeric ids** (`/category/abc`) go straight to "Category not found" with no request. Otherwise Postgres would reject the bigint cast and it would show as a request *error*.
- **Odd-count fix:** a `null` cell is appended to the FlatList data and rendered as an empty `View`. Cells use `flex: 1`, so both columns are always equal. The header count uses `products.length`.
- **`ProductCard` UI is unchanged.** Only its type import moved.
- **The valid-empty test used the real "Lab Coats & Safety" category** instead of creating a temporary one.
- **Live-update tests** (price 449 → 479, inserting a test product) were undone afterwards. The final counts were checked with SQL.
- **The README tail was rewritten** (architecture, schema, setup, security, tests, screenshots), because the A5 sections described local data that no longer exists. The A1–A5 milestone sections were kept.

## Follow-up (2026-12-15, after A10)
- Pranav asked Claude to finish the TODO items itself. Claude did the **A7 manual Table Editor insert** through the real dashboard UI
  (not SQL) with the planned values, so the row is genuinely a Table Editor insertion. Lecture Stationery now has 4 products and
  the catalogue has 17. The three other categories with 3 products still cover the odd-count grid case.
- **"Automatically expose new tables" turned off.** It only changes default privileges for *future* tables. The explicit A8 grants
  are untouched, and reads and the denied PATCH were re-checked with curl afterwards.
