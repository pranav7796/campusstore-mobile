# TODO for Pranav

Things that need you personally. Everything else in A6–A10 has been done and tested; see the README and `docs/evidence/`.

## All milestones
- [ ] **ADD alert check on a phone or emulator.** React Native's `Alert.alert` does nothing on Expo web, so Playwright saw no dialog. Open the app in Expo Go (`npx expo start`, then scan the QR code), open any category and tap **ADD**. You should see "Cart coming soon" with that product's name and price. If you want evidence, take a screenshot.
- [ ] **Watch each `demo.mp4`** in `docs/evidence/assignment-N/` before you submit, and record your own phone demo if your teacher wants a phone rather than web.
## A7: one manual Table Editor insertion: ✅ done
Done for you on 2026-12-15 through the dashboard's Table Editor (row id 38, "Yellow Highlighter Set", Lecture Stationery).
Evidence: `docs/evidence/assignment-7/manual-table-editor-insert/`. If your teacher wants it done by you, delete row 38 in the
Table Editor and add it again with the values in that README.

## A8: Postman (the brief asks for Postman specifically)
- [ ] Import `docs/evidence/assignment-8/CampusStore-A8.postman_collection.json` into Postman, then set the collection variables:
  `baseUrl` = `https://sadwhnrpvyobsfodpplt.supabase.co` and `publishableKey` = the `sb_publishable_…` key from your `.env` (never the secret key).
- [ ] Run requests 1–7. Requests 1–5 and 7 should return 200, and 6 (PATCH) should return **401 permission denied**. Take screenshots,
  **blur or crop the apikey value**, and save them in `docs/evidence/assignment-8/`.
- [x] "Automatically expose new tables" is now **off** (done 2026-12-15; see `docs/evidence/assignment-8/auto-expose-off.md`).

- [ ] **Be ready for the viva.** Read [`docs/study-guide.md`](study-guide.md).
