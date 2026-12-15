# TODO for Pranav

Things that need you personally. Everything else in A6–A10 has been done and tested; see the README and `docs/evidence/`.

## All milestones
- [ ] **ADD alert check on a phone or emulator.** React Native's `Alert.alert` does nothing on Expo web, so Playwright saw no dialog. Open the app in Expo Go (`npx expo start`, then scan the QR code), open any category and tap **ADD**. You should see "Cart coming soon" with that product's name and price. If you want evidence, take a screenshot.
- [ ] **Watch each `demo.mp4`** in `docs/evidence/assignment-N/` before you submit, and record your own phone demo if your teacher wants a phone rather than web.
## A7: one manual Table Editor insertion (required by the brief)
In the Supabase dashboard, open **Table Editor → products → Insert → Insert row**, then fill in:

| column | value |
|---|---|
| id | leave empty (generated) |
| name | `Yellow Highlighter Set` |
| image | `https://placehold.co/400x400/2C3E66/FFD23F/png?text=Highlighters` (temporary placeholder) |
| quantity | `Pack of 4` |
| price | `45` |
| category_id | `4` (Lecture Stationery: check that id 4 is still "Lecture Stationery" in the category table) |
| stock | `60` |
| is_available | leave default (`true`) |
| created_at | leave default |

Click **Save** and take a screenshot of the table showing the new row as your evidence. Lecture Stationery then has 4 products, and the app's header count updates by itself (A10).
To avoid duplicating rows, don't add this product to `seed.sql`.

## A8: Postman (the brief asks for Postman specifically)
- [ ] Import `docs/evidence/assignment-8/CampusStore-A8.postman_collection.json` into Postman, then set the collection variables:
  `baseUrl` = `https://sadwhnrpvyobsfodpplt.supabase.co` and `publishableKey` = the `sb_publishable_…` key from your `.env` (never the secret key).
- [ ] Run requests 1–7. Requests 1–5 and 7 should return 200, and 6 (PATCH) should return **401 permission denied**. Take screenshots,
  **blur or crop the apikey value**, and save them in `docs/evidence/assignment-8/`.
- [ ] Optional but recommended: in Supabase, go to **Integrations → Data API → Settings** and turn **off** "Automatically expose new tables",
  so future tables aren't granted to the API roles automatically. I didn't change this setting for you.

- [ ] **Be ready for the viva.** Read [`docs/study-guide.md`](study-guide.md).
