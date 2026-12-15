# Playwright run: a9-states
Date: 2026-12-15T06:30:21.933Z
Browser: Chromium (Playwright), Expo web at http://localhost:8081, viewport 390x844
Scenario time: 32.3 s, video duration: 32.3 s

## Checks
- PASS Loading state visible while request is pending
- PASS Grid appears after loading
- PASS Empty state for zero categories
- PASS No category cards rendered (no local fallback)
- PASS Error state for failed request
- PASS Error shows the message
- PASS Error state when the network fails (after supabase-js retries)
- PASS Normal live grid after removing interception

## Native dialogs seen by the browser
- none

## Supabase network responses
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc
- 500 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc

## Page errors
- none

## Console (errors/warnings only)
- error: Failed to load resource: the server responded with a status of 500 (Internal Server Error)
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
- error: Failed to load resource: net::ERR_INTERNET_DISCONNECTED
