# Playwright run: a10-states
Date: 2026-12-15T06:36:08.627Z
Browser: Chromium (Playwright), Expo web at http://localhost:8081, viewport 390x844
Scenario time: 26.2 s, video duration: 26.2 s

## Checks
- PASS Loading state while products request is pending
- PASS Products appear after loading
- PASS Request error state (distinct from not-found/empty)
- PASS Error is not shown as Category not found
- PASS Error is not shown as empty shelf
- PASS Network failure -> error state (after supabase-js retries)
- PASS Recovers when the network is back

## Native dialogs seen by the browser
- none

## Supabase network responses
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.6
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.6&order=id.asc
- 500 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.6&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.6
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.6&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.6

## Page errors
- none

## Console (errors/warnings only)
- error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
