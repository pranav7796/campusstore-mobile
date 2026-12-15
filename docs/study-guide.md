# CampusStore Week 3 — study guide

A plain-language tour of what was built in A6–A10, so you can explain every part of it yourself.
Read it next to the code. Every snippet here is copied from your repo.

---

## 1. Every file, simply

### Database (`database/`)
| File | What it does, in one breath |
|---|---|
| `schema.sql` | Creates the two tables. `category` has a generated `id`, a unique `name`, an `image` and `created_at`. `products` has a generated `id`, `name`, `image`, `quantity` (text), `price` (exact number, can't be negative), `category_id` (must point at a real category), `stock`, `is_available` and `created_at`. It switches on RLS and gives the public API **no** access yet. |
| `seed.sql` | Inserts 6 categories and 16 products. Each product finds its category **by name**, so it never guesses ids. `on conflict do nothing` makes it safe to run twice. |
| `queries.sql` | The A7 exercises: list, filter, `ILIKE` search, price filter and sort, `JOIN`, `LEFT JOIN … GROUP BY` counts, and one targeted `UPDATE`. |
| `permissions.sql` | A8: takes away every privilege, gives back **only SELECT**, and adds two read-only RLS policies. Products are readable only while `is_available` is true. |
| `tests/*.sql` | The exact test SQL that was run: constraint tests (A6), permission checks (A8) and live-update tests (A10). |

### App
| File | What it does |
|---|---|
| `utils/supabase.ts` | Makes **one** Supabase client from `.env`. If `.env` is missing, it gives `null` plus a friendly error message instead of crashing. |
| `src/types/category.ts` | `CategoryRow`, the shape the database sends (`id: number`). `Category`, the shape the app uses (`id: string`). `toCategory()` converts one to the other. |
| `src/types/product.ts` | Same idea for products. `toProduct()` also makes sure `price` is a `number`. |
| `src/app/(tabs)/index.tsx` | **Home.** Search box (controlled `TextInput`), then loads categories from Supabase and shows loading, error, empty or the grid. |
| `src/app/category/[id].tsx` | **One screen for every category.** It reads `id` from the URL, loads that category and its products from Supabase together, and shows loading, error, not found, or a 2-column `FlatList` (with an empty message when there are 0 products). |
| `src/components/CategoryCard.tsx` | One tappable category tile. It calls `onPress(category)` when tapped. |
| `src/components/ProductCard.tsx` | One product tile with an image, name, pack size, ₹ price and an ADD button that calls `onAdd(product)`. |
| `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx` | Navigation: a root Stack with the tabs (Home and Explore) inside it, and `category/[id]` pushed on top. |
| `.env` (not committed) / `.env.example` (committed) | `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. The example file has blank values. |

---

## 2. How data gets from the database to the screen

Take **opening "Study Gear"** as the example.

1. **Home mounts.** The `useEffect(() => { … }, [])` in `index.tsx` runs once and calls

   ```ts
   supabase.from('category').select('id, name, image').order('id', { ascending: true })
   ```

   supabase-js turns this into an HTTPS request:
   `GET https://<project>.supabase.co/rest/v1/category?select=id,name,image&order=id.asc` with the header `apikey: <publishable key>`.

2. **Supabase checks the request.** The publishable key makes it run as the `anon` role. `anon` has **SELECT** on `category` (a privilege), and the RLS
   policy `"Public can read categories"` lets every row through (`using (true)`). Postgres returns 6 rows as JSON, such as
   `{"id":6,"name":"Study Gear","image":"https://…"}`.

3. **The app converts the rows.** `(data ?? []).map(toCategory)` turns `id: 6` into `id: "6"`. Then `setCategories(...)` stores them and React re-renders.

4. **Rendering.** `categories.map((category) => <CategoryCard … onPress={handleCategoryPress} />)` draws the grid.

5. **Tap.** `handleCategoryPress(category)` calls

   ```ts
   router.push({ pathname: '/category/[id]', params: { id: category.id } });   // → /category/6
   ```

6. **Category screen mounts.** `useLocalSearchParams` gives `id = "6"`. The `useEffect(..., [id])` runs two queries **at the same time**:

   ```ts
   const [categoryResult, productsResult] = await Promise.all([
     supabase.from('category').select('id, name, image').eq('id', id).maybeSingle(),
     supabase.from('products').select('id, name, image, category_id, quantity, price')
       .eq('category_id', id).order('id', { ascending: true }),
   ]);
   ```

   The second one becomes `GET …/products?…&category_id=eq.6`. The **database** does the filtering, and RLS also drops any product with `is_available = false`.

7. **Saving the result.** The result is stored together with the id it belongs to:

   ```ts
   setResult({ forId: routeId, category: …toCategory…, products: (productsResult.data ?? []).map(toProduct), errorMessage: null });
   ```

8. **Choosing what to show.** If `result.forId` matches the current `id`, the screen shows the data. Otherwise it shows "Loading products…".
   With the data, the `FlatList` renders a `ProductCard` per product (2 per row), plus an empty spacer cell when the count is odd.

9. **ADD** calls `handleAdd(product)`, which runs `Alert.alert('Cart coming soon', …)`. Nothing is sent to the database.

---

## 3. The 15 viva prompts, answered with your code

**1. Why is a hosted relational database better than bundled arrays for a centrally managed catalogue?**
With arrays, the catalogue lived inside `src/data/products.ts` (deleted in A10). Changing one price meant editing code and shipping a new app.
Now the shop edits a row in Supabase and every phone sees it the next time the screen loads. You tested exactly that: price 449 → 479 appeared
without touching code. A relational database also **enforces rules** that arrays never could: prices can't be negative, and every product must
belong to a real category.

**2. What is the difference between Supabase and PostgreSQL?**
PostgreSQL is the **database engine**: tables, SQL, constraints, RLS. Supabase is a **hosted platform built around** a Postgres database. It adds the
dashboard (Table Editor, SQL Editor), the auto-generated **Data API** (REST URLs like `/rest/v1/products`), API keys, and client libraries such as
`@supabase/supabase-js`. Your SQL files are plain Postgres. `utils/supabase.ts` is the Supabase part.

**3. How do primary and foreign keys protect product relationships?**
`id bigint generated always as identity primary key` gives every row a unique id that is never null and can't be typed by hand.
`category_id bigint not null references public.category (id) on delete restrict` means a product **must** point at an existing category, and a
category that still has products **can't be deleted**. Your A6 tests proved both: inserting `category_id = 999999` failed with a foreign-key error,
and deleting a used category failed with "still referenced". So a product can never be orphaned.

**4. Why use numeric price and text quantity?**
`price numeric(10, 2) not null check (price >= 0)` is a number, so the database can sort, compare (`price < 100`) and validate it.
`numeric` (not float) stores money exactly, with no 0.1 + 0.2 rounding errors. The ₹ sign is added only in the UI: `₹{product.price}`.
`quantity text` holds things like `"750 ml"`, `"Box of 6"` or `"A4, 60 sheets"`, which mix numbers and words and are never used in maths.

**5. What is the difference between a database grant and an RLS policy?**
A **grant** says which *operations* a role may run on a table. `grant select on table public.products to anon, authenticated;` lets them read, and
since nothing else is granted, PATCH, POST and DELETE fail **before looking at any row**: `42501 permission denied` (A8 test 6).
An **RLS policy** says which *rows* an allowed operation can see. `create policy "Public can read available products" … using (is_available);`
In A8, setting `is_available = false` on product 16 made the same GET return `[]`. A request needs both, and they back each other up.

**6. Why is a publishable key allowed in the mobile bundle?**
Anything in the app can be extracted, so we only ship a key that is **meant to be public**. It just identifies the project and makes requests run as
the low-privilege `anon` role. What `anon` can do is decided by the database (SELECT only, RLS on), not by keeping the key secret. `utils/supabase.ts`
reads `process.env.EXPO_PUBLIC_SUPABASE_KEY`, which is the publishable key. The **secret/service-role key bypasses RLS** and the **database password**
is a full login, so neither ever goes in the app.

**7. Why test with a guest key instead of a secret key?**
Because the guest (publishable) key is what real users have. The secret key ignores RLS, so a test with it would succeed and prove nothing about
security. In A8, the PATCH with the guest key was refused, and the product's price was still 449 afterwards. That is the actual proof users can't change prices.

**8. Why does a SQL Editor query not prove public API access?**
The SQL Editor runs as the powerful `postgres` role, which skips the grants and RLS the API uses. A query can work in the SQL Editor while the API
returns `permission denied`, or `[]`. Only a request through the **Data API** with the **publishable key** (curl/Postman in A8, and the app itself)
tests what users can really do.

**9. What does useEffect's dependency array control?**
**When the effect runs again.** On Home it's `[]`, so it runs once when Home mounts: one category request per mount.
On the category screen it's `[id]`, so it runs on mount **and every time `id` changes** (for example `/category/4` → `/category/8`). The function it returns,
`return () => { isActive = false; }`, runs before the next run or on unmount, so an old request can't overwrite newer state.

**10. How do eq and maybeSingle differ from local filter and find?**
In A5: `products.filter((p) => p.categoryId === id)` and `categories.find(...)` ran **on the phone** over an array that was already bundled.
Now `.eq('category_id', id)` adds `category_id=eq.6` to the request, so the **database** filters and only matching rows travel over the network.
`.maybeSingle()` is the server-side `find`: it returns **one object or `null`** (not an error when nothing matches). That's how
`/category/999` becomes "Category not found" instead of a crash.

**11. Why normalize numeric IDs before route navigation?**
Postgres sends `id: 6` (a number), but route params are always **strings**: `useLocalSearchParams` gives `"6"`. `toCategory()` does
`id: String(row.id)` once, so the app's `Category.id` is always a string. Comparisons and `keyExtractor` (which must return a string) work the same everywhere,
and `router.push({ … params: { id: category.id } })` builds `/category/6`.

**12. How does Promise.all help when fetching category and products?**
The two queries don't depend on each other, so `Promise.all([...])` starts **both at once** and waits for both. That takes about the time of the slower one,
instead of the two added together. We also get both results together, so the screen never shows a title without products, or the other way round.

**13. Why are loading, error, empty and not-found distinct states?**
Each one tells the user something different and needs a different action:
- *Loading* ("Loading products…"): wait.
- *Error* ("Something went wrong…" with Go back): the request failed, maybe because there's no internet. Try again later.
- *Not found* ("Category not found" with Back to Home): the link is wrong.
- *Empty* ("Nothing on the shelf yet", "0 items"): the category is real and there's no stock yet.

If they were mixed up, a network error would wrongly tell the user a category doesn't exist. A10's tests check that an error is **not** shown as
"not found" or as an empty shelf.

**14. Why does the empty grid cell belong only to the UI?**
With 3 products in 2 columns, the last row has one card. The fix is `const gridCells: GridCell[] = products.length % 2 === 1 ? [...products, null] : products;`
and `null` renders an empty `<View style={styles.cell} />`. It is only a layout trick to keep widths equal (measured 170/170/170 px).
It is never saved to the database, never a `Product`, and the header uses `products.length`, so the count stays correct. Putting a fake product in the
database would show wrong counts and wrong data to every user.

**15. Does pressing ADD write anything to the database at this milestone?**
No. `handleAdd` only runs `Alert.alert('Cart coming soon', \`${product.name} (₹${product.price}) can't be added yet.\`)`. The app has no insert or update calls,
and even if it tried, the database would refuse: `anon` has no INSERT or UPDATE privilege (A8 test 7 got `42501`).

---

## 4. Likely follow-up questions
- **"Show me one useState binding."** `const [searchQuery, setSearchQuery] = useState('');` together with `value={searchQuery}` and `onChangeText={setSearchQuery}`.
  The input always shows the state, which is why it's called *controlled*.
- **"Show me a typed callback."** `onAdd: (product: Product) => void` in `ProductCard`'s props. The card calls `onAdd(product)` and the screen decides what happens (the alert).
- **"What does renderItem receive and keyExtractor return?"** `renderItem` gets `{ item }`, one entry of `data` (here a `Product` or the `null` spacer).
  `keyExtractor={(item) => item?.id ?? 'layout-spacer'}` returns a unique **string** key per cell.
- **"Why `isActive`?"** If you leave a screen before its request finishes, the cleanup sets `isActive = false`, and the late response is ignored instead of updating an old screen.
