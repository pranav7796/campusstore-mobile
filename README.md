# CampusStore

A mobile app for browsing campus essentials: stationery, snacks, study gear, bottles and hostel-room items.
It is browse-only: there is no checkout, cart or login. Since Week 3 (A6–A10) the whole catalogue lives in a **Supabase (PostgreSQL)** database
and the app reads it live through Supabase's read-only Data API.

Built with Expo (SDK 58), Expo Router, TypeScript, React Native core components and `@supabase/supabase-js`.

## Run it

```bash
npm install
cp .env.example .env  # then fill in your Supabase Project URL and publishable key
npx expo start        # press a (Android), i (iOS) or w (web), or scan the QR code with Expo Go
```

`.env` needs two values from your Supabase project (Dashboard → Project Settings → API / API Keys):

```
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

Use the **publishable** key only. Without `.env`, the app still opens and shows a "Supabase is not configured" message.

Checks:

```bash
npx tsc --noEmit
npx expo lint
```

## Milestones

| Tag | What it adds |
| --- | --- |
| `assignment-1` | Static Home: header row, search box, "Shop by Category" intro, safe area, StyleSheet |
| `assignment-2` | Controlled search with Clear button and "Searching for" preview; typed categories; reusable `CategoryCard` grid |
| `assignment-3` | Root Stack + `(tabs)` group; one dynamic `category/[id]` screen; "Category not found" fallback |
| `assignment-4` | Typed `Product` data linked by `categoryId`; `products.filter` per category; reusable `ProductCard` with ADD alert |
| `assignment-5` | Two-column `FlatList` catalog with header and empty states; separate "Category not found" view; final README |
| `assignment-6` | Supabase project + relational schema (`category`, `products`), constraints, RLS on (`database/schema.sql`) |
| `assignment-7` | Seeded 6 categories + 16 products by category name (`database/seed.sql`); SQL exercises (`database/queries.sql`) |
| `assignment-8` | Read-only Data API: revoke all, grant SELECT, SELECT-only RLS policies (`database/permissions.sql`); curl/Postman tests |
| `assignment-9` | `@supabase/supabase-js` client in `utils/supabase.ts`; Home loads live categories with loading/error/empty states |
| `assignment-10` | Category screen loads its category (`maybeSingle`) and products (`eq`) with `Promise.all`; local data removed; odd-count spacer |

## Assignment 1: Static Home

- `SafeAreaView` (from `react-native-safe-area-context`) keeps the header clear of the notch and status bar.
- Header uses `flexDirection: 'row'` with `justifyContent: 'space-between'`: brand and tagline on the left, a campus badge on the right.
- Search `TextInput` has a placeholder. It is uncontrolled in this milestone.
- `ScrollView` holds the "Shop by Category" title and intro text, so small phones can scroll.
- Every string is inside `<Text>`. All styles are in `StyleSheet.create`, and colours come from `src/theme/colors.ts`.

## Assignment 2: Interactive Home and Data-Driven Categories

- `searchQuery` is held in `useState`. The `TextInput` gets `value={searchQuery}` and `onChangeText={setSearchQuery}`, which makes it a controlled input.
- **Clear** only appears when `searchQuery.length > 0`.
- "Searching for: ..." only appears when `searchQuery.trim()` is not empty. Nothing is filtered yet.
- `src/data/categories.ts` exports `type Category = { id; name; image }` and a typed `Category[]` with 5 campus categories.
- `src/components/CategoryCard.tsx` takes `category: Category` and `onPress: (category: Category) => void`. It renders a `Pressable` card with an accessibility label, an `Image` and the name.
  If the remote image fails to load, the card shows the category's first letter instead.
- Home renders `categories.map(...)` with `key={category.id}` into a two-column grid (`flexWrap: 'wrap'`, cards at `width: '48%'`).
- Tapping a card shows `Alert.alert(category.name, ...)`.

## Assignment 3: Category Navigation

- `src/app/_layout.tsx` is the root `Stack`. Its first screen is the `(tabs)` group, with the header hidden.
- `src/app/(tabs)/_layout.tsx` keeps the template's native tab navigator (`NativeTabs`) with the Home and Explore tabs.
- Home calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` inside the card's `onPress` callback.
- `src/app/category/[id].tsx` is the only category screen:
  - `const { id } = useLocalSearchParams<{ id: string }>()`
  - `categories.find((item) => item.id === id)`
  - `<Stack.Screen options={{ title: category?.name ?? 'Category' }} />`
- An unknown ID such as `/category/999` shows "Category not found" with a Back to Home button. It does not crash.
- The category screen opens in the root Stack, above the tabs. The Stack's Back button returns to Home.

## Assignment 4: Product Data and Reusable Cards

- `src/data/products.ts` exports `type Product = { id; categoryId; name; price: number; quantity; image }` and 12 products spread over 5 categories. Each category has at least 2.
- `product.categoryId` holds a real `Category.id`. That is the only link between the two arrays.
- The category screen runs `products.filter((product) => product.categoryId === id)`, so a product can only show up in its own category.
- `src/components/ProductCard.tsx` takes `product: Product` and `onAdd: (product: Product) => void`. It shows the image, the name (limited to 2 lines with `numberOfLines={2}`), the pack size, `₹{product.price}` and an **ADD** button.
- `price` is stored as a number. The ₹ sign is only added in the UI.
- **ADD** shows a product-specific alert: "Cart coming soon: <name> (₹price) can't be added yet." There is no cart state, counter or storage.
- This milestone renders products with `ScrollView` + `map` (`key={product.id}`) in a two-column `flexWrap` grid.

## Assignment 5: Complete Browsing Experience

- The `ScrollView` + `map` product list is replaced by `FlatList`:
  - `data={categoryProducts}`
  - `renderItem={({ item }) => <ProductCard product={item} onAdd={handleAdd} />}`
  - `keyExtractor={(item) => item.id}`
  - `numColumns={2}`, with `columnWrapperStyle` spacing the two cards in each row
  - `ListHeaderComponent` shows the category title and item count
  - `ListEmptyComponent` shows "Nothing on the shelf yet"
- **Valid but empty**: `lab-safety` ("Lab Coats & Safety") is a real category with no products, so it shows the dashed empty card. It is kept in the data so the empty state can always be tested.
- **Invalid ID**: `/category/999` returns early with a separate "Category not found" view and a Back to Home button. The FlatList is never rendered.
- `SafeAreaView` uses `edges={['left', 'right', 'bottom']}` on the category screen because the Stack header already handles the top inset.

---

## Assignment 6: CampusStore Database (Supabase)

Week 3 moves the catalogue to a Supabase (PostgreSQL) backend. The app itself is unchanged in A6 and still uses the A5 local arrays.

**Schema** ([`database/schema.sql`](database/schema.sql)), applied once to my own development project:

| Table | Columns | Rules |
| --- | --- | --- |
| `category` | `id`, `name`, `image`, `created_at` | `id` generated identity primary key; `name` unique, not null; `image` not null; `created_at` defaults to `now()` |
| `products` | `id`, `name`, `image`, `quantity`, `price`, `category_id`, `stock`, `is_available`, `created_at` | `price numeric(10,2)` with `check (price >= 0)`; `category_id` not null, foreign key to `category.id` with `on delete restrict`; `stock >= 0`, default 0; `is_available` default true; unique `(category_id, name)` |

**One-to-many relationship:** one category has many products, and every product has exactly one category.
`products.category_id` stores the `id` of its category. The foreign key rejects a product that points at a category
which doesn't exist, and `on delete restrict` stops a category from being deleted while products still use it,
so a product can never be orphaned.

```
category (1) ──────< products (many)
  id  ◄──────────────  category_id
```

**Security:** Row Level Security is enabled on both tables, and every privilege is revoked from the API roles (`anon`, `authenticated`),
so the public API can read nothing yet. No write policies exist. Read access comes in A8.

**Evidence:** [docs/evidence/assignment-6](docs/evidence/assignment-6/query-results.md). It covers the constraint tests (negative price, bad category,
nulls, duplicate name, manual id, delete-restrict), which all ran against the real database, plus Table Editor screenshots and a 47 s demo
showing that the A5 app still works.

## Assignment 7: Seed and Query the Campus Catalogue

- [`database/seed.sql`](database/seed.sql) batch-inserts **6 categories and 16 products** (3 + 3 + 3 + 3 + 4 + 0).
  "Lab Coats & Safety" is a real category with no stock yet, and four categories have an odd count (3), so the A10 grid can be tested.
- Products get their `category_id` by **looking up the category name**, never by guessing ids. The generated ids really did start at 4,
  because the A6 tests had already used 1–3.
- **No duplicates:** `on conflict do nothing` (unique `category.name` and unique `(category_id, name)` on products) means
  a second run inserts 0 rows. I tested this.
- [`database/queries.sql`](database/queries.sql) has the seven exercises: all rows, one category, `ILIKE` search, price < ₹100,
  sort by price, `JOIN` with category names, `LEFT JOIN … GROUP BY` counts (including the empty category), and one targeted image update.
  The update was checked with an md5 fingerprint of every other row, before and after.
- All 22 image URLs return HTTP 200. The `placehold.co` images are labelled **temporary placeholders**.
- The app still uses its A5 local arrays.

**Evidence:** [docs/evidence/assignment-7](docs/evidence/assignment-7/query-results.md) has the real query results, Table Editor screenshots, the image URL check and the regression demo.
The one manual Table Editor insertion is described in [docs/TODO-for-me.md](docs/TODO-for-me.md).

## Assignment 8: Secure, Read-Only Data API

- **Privileges:** [`database/permissions.sql`](database/permissions.sql) first revokes **all** privileges from `anon` and `authenticated`, then grants back only **SELECT** on `category` and `products`.
- **RLS policies:** RLS stays on, with one SELECT policy per table. Categories are all public. Products are public only while `is_available = true`. There are no write policies.
- **Keys:** the app may only use the **publishable key**. The database password and the secret/service-role key never leave the Supabase dashboard,
  because the secret key bypasses RLS and the password is a full database login.
- **Tests:** these were run with curl and recorded in a browser; the Postman collection has the same requests. Every GET returns rows, filtering by `category_id` and price works,
  and a no-op PATCH, a POST and a DELETE with the guest key are all refused with `42501 permission denied` (HTTP 401). Prices were unchanged afterwards.
  Hiding product 16 with `is_available = false` removed it from public reads, and it was restored afterwards.
- **Postman collection:** [`docs/evidence/assignment-8/CampusStore-A8.postman_collection.json`](docs/evidence/assignment-8/CampusStore-A8.postman_collection.json). Its `baseUrl` and `publishableKey` variables are blank.

**Evidence:** [docs/evidence/assignment-8](docs/evidence/assignment-8/README.md) has the redacted request and response output, the privilege and policy queries,
dashboard screenshots, a 40 s live API video, and the explanation of exposure vs privileges vs policies.

## Assignment 9: Expo + Supabase, Live Home Categories

- `@supabase/supabase-js` was installed with `npx expo install`. [`utils/supabase.ts`](utils/supabase.ts) builds the client from
  `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. If either is missing it doesn't crash: it exports `supabase = null` and a readable error message.
- `Category` moved to [`src/types/category.ts`](src/types/category.ts). `toCategory()` turns the database's numeric `id` into a string, because route params are strings.
- **Home** fetches `select('id, name, image')` once per mount (`useEffect` with `[]`). An `isActive` flag set to false in the cleanup ignores a response that
  arrives after Home has unmounted. The screen shows exactly one of: **loading**, **error**, **empty** or the **`CategoryCard` grid**. It never falls back to local data.
- Search preview, Clear, tabs and navigation are unchanged. Tapping a card pushes `/category/<database id>`.
- **Temporary (until A10):** the category screen still uses the A5 local product arrays. Their category ids were changed to the real database ids (4–9) so navigation matches.

**Evidence:** [docs/evidence/assignment-9](docs/evidence/assignment-9/README.md). It has the live demo (16/16 checks), a database rename shown after remount and then restored,
controlled loading/empty/error/network tests (8/8), a missing-config build (3/3), typecheck and lint.

## Assignment 10: Live Product Catalogue

- `Product` moved to [`src/types/product.ts`](src/types/product.ts). It uses `category_id` instead of `categoryId`, and `toProduct()` turns ids into strings and `price` into a `number`.
- [`src/app/category/[id].tsx`](src/app/category/[id].tsx) reads the route `id`, then runs two independent queries **at the same time** with `Promise.all`:
  - `category … .eq('id', id).maybeSingle()` returns one row or `null`
  - `products … .eq('category_id', id)` filters on the **server**, so only this category's products are downloaded
- `useEffect(..., [id])` fetches again whenever the route id changes. Each result remembers the id it was loaded for (`forId`). If that doesn't match
  the current id, the screen shows "loading", so a previous category's products can never appear. An `isActive` flag also ignores responses that arrive after cleanup.
- There are four separate outcomes: **loading**, **request error**, **Category not found** (no row, or an id that isn't a number) and **valid category**.
  A valid category with 0 products uses the FlatList's `ListEmptyComponent`.
- **Odd number of products:** one `null` cell is added after the products. It renders an empty `View`, so the last card keeps the same width as the
  others (`cell: { flex: 1 }`). The header count uses `products.length`, so the spacer is never counted and is never a product.
- `src/data/categories.ts` and `src/data/products.ts` were **deleted**. All categories and products now come from Supabase.
- ADD is still a product-specific `Alert` placeholder, with no cart and no writes.

**Evidence:** [docs/evidence/assignment-10](docs/evidence/assignment-10/README.md). It has the live demo (28/28 checks, 51 s), the controlled loading/error/network states (7/7),
a database price change and a newly inserted product shown after reopening (both undone afterwards), and typecheck/lint.

## Architecture

```
 Supabase project (PostgreSQL)                               Expo app
 ┌──────────────────────────────┐   HTTPS (Data API)    ┌───────────────────────────────┐
 │ category  (id, name, image)  │◄──────────────────────│ utils/supabase.ts             │
 │ products  (…, category_id →) │  apikey = publishable │   createClient(URL, KEY)      │
 │ RLS on · SELECT-only grants  │──── JSON rows ───────►│ Home: select category list    │
 └──────────────────────────────┘                       │ category/[id]: Promise.all(   │
                                                        │   category maybeSingle,       │
                                                        │   products eq category_id)    │
                                                        │ toCategory / toProduct        │
                                                        │ CategoryCard / ProductCard    │
                                                        └───────────────────────────────┘
```

## Schema relationship

```
category (1) ──────< products (many)
  id  ◄──────────────  category_id   (NOT NULL, FOREIGN KEY … ON DELETE RESTRICT)
```

One category has many products, and each product belongs to exactly one category. The full SQL is in [`database/`](database/):

| File | Purpose |
| --- | --- |
| [`schema.sql`](database/schema.sql) | Tables, keys, constraints, index, RLS on, API privileges revoked (A6) |
| [`seed.sql`](database/seed.sql) | 6 categories and 16 products, re-runnable without duplicates (A7) |
| [`queries.sql`](database/queries.sql) | SQL exercises (A7) |
| [`permissions.sql`](database/permissions.sql) | Revoke all, grant SELECT, read-only RLS policies (A8) |
| [`tests/`](database/tests/) | Constraint tests, permission checks, live-update tests |

## Setup

1. `npm install`
2. Create your own Supabase project, then run `database/schema.sql`, `database/seed.sql` and `database/permissions.sql` in the SQL Editor, in that order.
3. `cp .env.example .env` and fill in:

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
   ```

4. `npx expo start`

## Security model

- **The app only ever has the publishable key.** It is designed to be public, and it makes every request run as the low-privilege `anon` role.
- **Privileges:** `anon` and `authenticated` have **SELECT only** on `category` and `products`. INSERT, UPDATE and DELETE are not granted.
- **RLS** is on for both tables. The only policies are SELECT policies: all categories are readable, and products are readable only while `is_available = true`.
- **Never in the app or the repo:** the database password, the secret/service-role key (it bypasses RLS) and `.env`. Git ignores `.env`, and `.env.example` has blank values.
- **Tested:** a guest PATCH, POST and DELETE all returned `42501 permission denied` (HTTP 401) and the data was unchanged. See [A8 evidence](docs/evidence/assignment-8/README.md).

## Navigation flow

```
Root Stack (src/app/_layout.tsx)
├── (tabs)  ── NativeTabs, header hidden
│   ├── Home     (tabs)/index.tsx    search + LIVE category grid
│   └── Explore  (tabs)/explore.tsx  campus tips
└── category/[id]                    pushed on top of the tabs
        loading                 → spinner
        request failed          → "Something went wrong"
        no such category        → "Category not found"
        category + products     → 2-column FlatList of ProductCards
        category, 0 products    → ListEmptyComponent

Home ──tap CategoryCard──► router.push({ pathname: '/category/[id]', params: { id } })   (id = database id as a string)
category/[id] ──Back──► Home
ProductCard ──ADD──► Alert ("Cart coming soon"), nothing is written
```

## Folder tree

```
database/
  schema.sql  seed.sql  queries.sql  permissions.sql
  tests/      a6-constraint-tests.sql  a8-permission-checks.sql  a10-live-update-tests.sql
utils/
  supabase.ts            Supabase client (or null + readable error if .env is missing)
src/
  app/
    _layout.tsx          root Stack
    (tabs)/
      _layout.tsx        NativeTabs: Home + Explore
      index.tsx          Home (live categories)
      explore.tsx        Explore
    category/
      [id].tsx           dynamic category screen (live category + products)
  components/
    CategoryCard.tsx
    ProductCard.tsx
  types/
    category.ts          Category, CategoryRow, toCategory
    product.ts           Product, ProductRow, toProduct
  theme/
    colors.ts            shared palette
docs/
  evidence/assignment-6 … assignment-10
  decisions.md  TODO-for-me.md  study-guide.md  week3-brief.md
.env.example
```

## TypeScript models

```ts
// Database rows (numbers come from Postgres)
type CategoryRow = { id: number; name: string; image: string };
type ProductRow  = { id: number; name: string; image: string; category_id: number; quantity: string; price: number | string };

// App models (ids are strings because routes are strings; price is a number)
type Category = { id: string; name: string; image: string };
type Product  = { id: string; name: string; image: string; category_id: string; quantity: string; price: number };

type CategoryCardProps = { category: Category; onPress: (category: Category) => void };
type ProductCardProps  = { product: Product;  onAdd: (product: Product) => void };
```

## Catalogue (in Supabase)

| DB id | Category | Products |
| --- | --- | --- |
| 4 | Lecture Stationery | 4 (3 seeded + 1 added by hand in Table Editor) |
| 5 | Late-Night Snacks | 3 |
| 6 | Study Gear | 3 |
| 7 | Bottles & Sippers | 3 |
| 8 | Hostel Room Essentials | 4 |
| 9 | Lab Coats & Safety | 0 (valid empty category) |

Total: 17 products. The ids start at 4 because the A6 constraint tests used up 1–3. The app never assumes particular ids.

## Test scenarios

| # | Steps | Expected | Result (Expo web) |
| --- | --- | --- | --- |
| 1 | Open the app | Home shows the header, search box and 6 **live** categories | ✅ A9/A10 |
| 2 | Type `notebook`, then tap Clear | "Searching for" preview, then it clears | ✅ |
| 3 | Open each populated category | Only that category's products; header count matches the database | ✅ all 5 |
| 4 | Open a 3-item category (Lecture Stationery at test time; now use Study Gear, Snacks or Bottles) | Last card is the same width as the others; header says 3 | ✅ 170/170/170 px |
| 5 | Open Lab Coats & Safety | "0 items" plus "Nothing on the shelf yet" | ✅ |
| 6 | Open `/category/999` and `/category/abc` | "Category not found", no crash | ✅ |
| 7 | Slow, failed or offline request | Loading spinner / "Something went wrong" (not "not found", not empty) | ✅ controlled responses |
| 8 | Start without `.env` | App opens and Home shows "Supabase is not configured" | ✅ |
| 9 | Change a price in Supabase, then reopen the category | New price shows (₹449 → ₹479), then restored | ✅ |
| 10 | Insert a product in Supabase, then reopen its category | It appears (4 items), then deleted | ✅ |
| 11 | Back, Explore tab | Work as before | ✅ |
| 12 | Tap ADD | Alert "Cart coming soon" naming the product and price | ⚠️ not testable on web (`Alert` is a no-op there). Check on a phone. |

## Screenshots

From the Expo web preview at a 390 px phone width, with live data. On web, `NativeTabs` draws the tab switcher at the top. On Android and iOS it is a bottom tab bar.

| Home (live) | Odd-count grid | Empty category | Not found | Request error |
| --- | --- | --- | --- | --- |
| ![Home](docs/evidence/assignment-9/live-demo/01-home-live-categories.png) | ![Odd](docs/evidence/assignment-10/live-demo/01-odd-count-equal-width.png) | ![Empty](docs/evidence/assignment-10/live-demo/03-valid-empty-category.png) | ![Not found](docs/evidence/assignment-10/live-demo/04-unknown-id-999.png) | ![Error](docs/evidence/assignment-10/states/02-category-request-error.png) |

Earlier A1–A5 screenshots are in [`docs/screenshots/`](docs/screenshots/).

**Known limitations:** product photos are hot-linked from Unsplash and placehold.co, so a phone without internet, or one where those hosts are blocked,
shows the lettered fallback block instead. Five items use temporary placehold.co images until real photos are available.

## Out of scope (on purpose)

No authentication, cart or quantity state, persistence, Context/Redux, storage uploads, realtime, payments or extra UI libraries. **ADD** only shows an alert and writes nothing.
