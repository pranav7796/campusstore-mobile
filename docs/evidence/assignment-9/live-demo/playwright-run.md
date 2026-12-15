# Playwright run: a9-live
Date: 2026-12-15T06:27:42.305Z
Browser: Chromium (Playwright), Expo web at http://localhost:8081, viewport 390x844
Scenario time: 43.9 s, video duration: 44.0 s

## Checks
- PASS Home requested categories from Supabase (HTTP 200)
- PASS Supabase returned 6 categories
- PASS Request selected only id, name, image
- PASS Card rendered for "Lecture Stationery"
- PASS Card rendered for "Late-Night Snacks"
- PASS Card rendered for "Study Gear"
- PASS Card rendered for "Bottles & Sippers"
- PASS Card rendered for "Hostel Room Essentials"
- PASS Card rendered for "Lab Coats & Safety"
- PASS Search preview still works
- PASS Clear still works
- PASS Navigates to /category/6 (real DB id as string)
- PASS Category 6 shows its (temporary local) products
- PASS Navigates to /category/7
- PASS Category 9 empty state
- PASS Invalid id still shows Category not found

## Native dialogs seen by the browser
- none

## Supabase network responses
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc

## Page errors
- none

## Console (errors/warnings only)
