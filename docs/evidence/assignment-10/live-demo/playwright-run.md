# Playwright run: a10-live
Date: 2026-12-15T06:35:30.209Z
Browser: Chromium (Playwright), Expo web at http://localhost:8081, viewport 390x844
Scenario time: 51.1 s, video duration: 51.1 s

## Checks
- PASS Home search preview
- PASS Lecture Stationery: products request filtered on the server (category_id=eq.4) -> 200
- PASS Lecture Stationery: category request by id (maybeSingle) -> 200
- PASS Lecture Stationery: header count = 3 (matches database)
- PASS Lecture Stationery: shows "Ruled Notebook for Lecture Notes"
- PASS Lecture Stationery: shows "Colour Pencil Set for Engineering Drawing"
- PASS Lecture Stationery: shows "Spiral Sketch Pad"
- PASS Odd count: all 3 cards equal width (170, 170, 170 px)
- PASS Hostel Room Essentials: products request filtered on the server (category_id=eq.8) -> 200
- PASS Hostel Room Essentials: category request by id (maybeSingle) -> 200
- PASS Hostel Room Essentials: header count = 4 (matches database)
- PASS Hostel Room Essentials: shows "Wooden Study Stool"
- PASS Hostel Room Essentials: shows "Canvas Laundry Tote"
- PASS Hostel Room Essentials: shows "LED Study Desk Lamp"
- PASS Hostel Room Essentials: shows "Foldable Clothes Drying Rack"
- PASS Switching: no Lecture Stationery product visible in Hostel
- PASS Study Gear: products request filtered on the server (category_id=eq.6) -> 200
- PASS Study Gear: category request by id (maybeSingle) -> 200
- PASS Study Gear: header count = 3 (matches database)
- PASS Study Gear: shows "Exam Clipboard with Pad"
- PASS Study Gear: shows "Wireless Mouse for Library Laptops"
- PASS Study Gear: shows "Over-Ear Headphones"
- PASS Valid empty category message
- PASS Empty category header says 0 items
- PASS Unknown numeric id 999 -> Category not found
- PASS Non-numeric id -> Category not found (no request)
- PASS Back to Home works
- PASS Explore tab works

## Native dialogs seen by the browser
- none

## Supabase network responses
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.4
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.4&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.8
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.8&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.6&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.6
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.9
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.9&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&id=eq.999
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/products?select=id%2Cname%2Cimage%2Ccategory_id%2Cquantity%2Cprice&category_id=eq.999&order=id.asc
- 200 GET https://sadwhnrpvyobsfodpplt.supabase.co/rest/v1/category?select=id%2Cname%2Cimage&order=id.asc

## Page errors
- none

## Console (errors/warnings only)
