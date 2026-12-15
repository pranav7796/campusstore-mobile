# Playwright run: a8-api
Date: 2026-12-15T06:24:12.566Z
Browser: Chromium (Playwright), Expo web at http://localhost:8081, viewport 900x700
Scenario time: 39.1 s, video duration: 39.8 s

## Checks
- PASS 1. All categories -> HTTP 200
- PASS 2. All products -> HTTP 200
- PASS 3. Products in category 6 -> HTTP 200
- PASS 4. Products under 100, cheapest first -> HTTP 200
- PASS 5. Product 12 before write test -> HTTP 200
- PASS PATCH denied (401/403)
- PASS 7. Product 12 after write test (unchanged) -> HTTP 200
- PASS Price still 449

## Native dialogs seen by the browser
- none

## Supabase network responses
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id,name&order=id
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id,name,price,category_id&order=id
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id,name,price&category_id=eq.6&order=id
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id,name,price&id=eq.12
- 401 PATCH https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?id=eq.12
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id,name,price&id=eq.12

## Page errors
- none

## Console (errors/warnings only)
- error: Failed to load resource: the server responded with a status of 401 ()
