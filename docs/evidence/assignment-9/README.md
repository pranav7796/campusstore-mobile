# Assignment 9 — Expo + Supabase SDK, live Home categories

Tested 2026-12-15 on **Expo web** (Chromium via Playwright, phone viewport 390×844). No Android emulator was available.
Every check below ran against the real app and the real Supabase project, except where a run is marked as a *controlled response*.

## What changed

| File | Change |
|---|---|
| `package.json` | `@supabase/supabase-js` added with `npx expo install`. It is the only new app library. |
| [`utils/supabase.ts`](../../../utils/supabase.ts) | Creates the client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (the publishable key). If either is missing, it exports `supabase = null` and a readable `supabaseConfigError` instead of throwing. |
| [`.env.example`](../../../.env.example) | Blank placeholders. `.env` is git-ignored, which `git check-ignore .env` confirms. |
| [`src/types/category.ts`](../../../src/types/category.ts) | The `Category` type moved here. `CategoryRow` is the database shape (number id), and `toCategory()` turns the id into a string for navigation. |
| [`src/app/(tabs)/index.tsx`](../../../src/app/(tabs)/index.tsx) | `useState` + `useEffect([])` fetch `select('id, name, image')` once per mount. An `isActive` flag set to false in the cleanup ignores stale responses. The screen shows exactly one of loading, error, empty, or the `CategoryCard` grid. There is no fallback to local arrays. |
| `src/data/categories.ts`, `src/data/products.ts` | **A9 temporary.** These are only used by the category screen now. Their ids were aligned with the real database ids (4–9), so `/category/6` opens Study Gear's local products. Both files are deleted in A10. |

**Known limitation (intermediate checkpoint):** the category screen still shows the A5 **local** product list, so it doesn't yet reflect database product changes.
That migration is A10.

## Results

### Live categories ([`live-demo/`](live-demo/), video 44 s) — 16/16 checks passed
- Request: `200 GET …/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc`. It asks for only the three needed columns.
- All 6 database categories render as cards. Search preview and Clear still work.
- Tapping Study Gear goes to `/category/6`, the real database id as a string. Bottles goes to `/category/7`, and Lab Coats (9) shows the empty state. `/category/999` shows Category not found, and Back works.
- Home fetched once per mount: the run shows 2 requests for 2 mounts (the first load, then "Back to Home" after a full page load).

### Editing the database, then remounting ([`db-edit-remount/`](db-edit-remount/))
| step | action (Supabase MCP `execute_sql`) | Home after a fresh mount |
|---|---|---|
| 1 | `update category set name = 'Bottles & Sippers (Updated in DB)' where id = 7` | shows **"Bottles & Sippers (Updated in DB)"** ([screenshot](db-edit-remount/step1/01-after-db-rename.png)) |
| 2 | `update category set name = 'Bottles & Sippers' where id = 7` (restored) | back to **"Bottles & Sippers"** ([screenshot](db-edit-remount/step2/01-after-restore.png)) |

No source file was edited between the two steps. These two runs were screenshot-only, so their videos were deleted. The `playwright-run.md` files still mention the video length.

### Loading, empty and error states ([`states/`](states/), video 32 s) — 8/8 checks passed
These use **controlled responses**: Playwright intercepts the category request. The app code is unchanged.

| state | how it was produced | result |
|---|---|---|
| Loading | request held for 4 s | "Loading categories…" spinner ([01](states/01-state-loading.png)) |
| Empty catalogue | response `[]` (HTTP 200) | "No categories yet", **0 cards, no local fallback** ([02](states/02-state-empty.png)) |
| Request error | response HTTP 500 with a PostgREST-style error body | "Something went wrong: Could not load categories: Simulated server error (Playwright test)" ([03](states/03-state-request-error.png)) |
| Network failure | request aborted (`internetdisconnected`) | "Something went wrong: Could not load categories: TypeError: Failed to fetch" ([04](states/04-state-network-error.png)) |

The first attempt at the network-failure check **failed** with a 5 s timeout. supabase-js retries a failed GET several times before it reports an error,
so the error appeared later than that. The screenshot showed the error state was correct, so the check's timeout was raised to 20 s and it passed on the rerun.

### Missing configuration ([`missing-config/`](missing-config/)) — 3/3 checks passed
- The app was built with `EXPO_NO_DOTENV=1 npx expo export --platform web --clear`, so no `.env` was loaded, and served on a separate port.
  A grep of that bundle found 0 occurrences of the project URL.
- Result: the app renders, Home shows "Supabase is not configured. Copy .env.example to .env…", search still works, and no Supabase request is made
  ([screenshot](missing-config/01-missing-config-error.png)).
- The first attempt ran a second `expo start` without `.env`. It **failed**, because Metro's shared cache still had the values inlined. The export-based method above replaced it.

### Static checks
[`typecheck-and-lint.txt`](typecheck-and-lint.txt): `npx tsc --noEmit` exit 0, `npx expo lint` exit 0.

## Not tested here
- **The ADD alert:** `Alert.alert` does nothing on React Native Web. Checking it on a phone is in [TODO-for-me.md](../../TODO-for-me.md).
- **A physical phone or emulator:** only Expo web was available.
- **Known web-only layout quirk (already in A5):** on web, the native tab bar draws as a pill over the top of the header. Native iOS and Android put tabs at the bottom.
