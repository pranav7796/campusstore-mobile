#!/usr/bin/env bash
# CampusStore A8 — Data API tests with curl (the same requests as the Postman collection).
# Reads EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY from .env (publishable key only).
# The key is never printed: commands are echoed with the placeholder {{publishableKey}}.
# Usage (from the repo root): bash docs/evidence/assignment-8/curl-tests.sh [step...]
set -u
set -a; source .env; set +a
URL="$EXPO_PUBLIC_SUPABASE_URL/rest/v1"
KEY="$EXPO_PUBLIC_SUPABASE_KEY"

run() { # run <label> <method> <path> [json-body]
  local label="$1" method="$2" path="$3" body="${4:-}"
  echo "### $label"
  echo "\$ curl -X $method '{{baseUrl}}/rest/v1/$path' -H 'apikey: {{publishableKey}}'${body:+ -H 'Content-Type: application/json' -H 'Prefer: return=representation' -d '$body'}"
  if [ -n "$body" ]; then
    curl -s -w '\nHTTP %{http_code}\n' -X "$method" "$URL/$path" -H "apikey: $KEY" \
      -H 'Content-Type: application/json' -H 'Prefer: return=representation' -d "$body"
  else
    curl -s -w '\nHTTP %{http_code}\n' -X "$method" "$URL/$path" -H "apikey: $KEY"
  fi
  echo
}

steps="${*:-reads writes}"
for step in $steps; do
  case "$step" in
    reads)
      run "1. GET all categories" GET "category?select=id,name,image&order=id"
      run "2. GET all products" GET "products?select=id,name,quantity,price,category_id&order=id"
      run "3. GET products in category 6 (Study Gear)" GET "products?select=id,name,price,category_id&category_id=eq.6&order=id"
      run "4. GET products under 100, cheapest first" GET "products?select=id,name,price&price=lt.100&order=price.asc"
      ;;
    writes)
      run "5. GET product 12 before the write test" GET "products?select=id,name,price&id=eq.12"
      run "6. PATCH product 12 price to the SAME value (no-op) with the guest key: must be denied" PATCH "products?id=eq.12" '{"price":449}'
      run "7. POST a new product with the guest key: must be denied" POST "products" '{"name":"Hack Test","image":"https://placehold.co/400","quantity":"1","price":1,"category_id":6}'
      run "8. DELETE product 12 with the guest key: must be denied" DELETE "products?id=eq.12"
      run "9. GET product 12 after the write tests: must be unchanged" GET "products?select=id,name,price&id=eq.12"
      echo "### 10. GET categories with NO apikey header: must be rejected"
      echo "\$ curl '{{baseUrl}}/rest/v1/category?select=id'"
      curl -s -w '\nHTTP %{http_code}\n' "$URL/category?select=id"
      echo
      ;;
    product16)
      run "GET product 16 (Tritan Sipper)" GET "products?select=id,name,is_available&id=eq.16"
      ;;
  esac
done
