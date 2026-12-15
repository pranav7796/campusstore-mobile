-- CampusStore — Assignment 6: relational schema
-- Run once on a fresh project (SQL Editor, or as a migration). It is NOT written to be re-run:
-- running it twice would fail on "relation already exists", which is what we want — no duplicates.
--
-- Relationship: one category has many products (one-to-many).
--   category.id  <──  products.category_id   (foreign key)

-- ---------------------------------------------------------------------------
-- category: one row per shelf in the campus store
-- ---------------------------------------------------------------------------
create table public.category (
  -- Postgres generates the id itself (1, 2, 3 …); we never type ids by hand.
  id         bigint generated always as identity primary key,
  -- unique + not null: two categories can't share a name, and every category has one.
  name       text not null unique,
  image      text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- products: every item belongs to exactly one category
-- ---------------------------------------------------------------------------
create table public.products (
  id           bigint generated always as identity primary key,
  name         text not null,
  image        text not null,
  -- Pack size is text because it mixes numbers and units: "750 ml", "Box of 6".
  quantity     text not null,
  -- numeric (not float) stores money exactly; the check rejects negative prices.
  price        numeric(10, 2) not null check (price >= 0),
  -- Required link to a category. ON DELETE RESTRICT: a category that still has
  -- products cannot be deleted, so no product is ever left pointing at nothing.
  category_id  bigint not null references public.category (id) on delete restrict,
  -- Optional columns: stock count and a switch to hide an item without deleting it.
  stock        integer not null default 0 check (stock >= 0),
  is_available boolean not null default true,
  created_at   timestamptz not null default now(),
  -- Same product name can't be added twice to the same category (stops duplicate seeds).
  unique (category_id, name)
);

-- The app always asks "products where category_id = X", so index that column.
create index products_category_id_idx on public.products (category_id);

-- ---------------------------------------------------------------------------
-- Row Level Security: ON for both tables. With RLS on and no policies,
-- the public API can read or write nothing. Read policies come in A8
-- (database/permissions.sql). We deliberately create no write policies.
-- ---------------------------------------------------------------------------
alter table public.category enable row level security;
alter table public.products enable row level security;

-- Explicit exposure: start with NO table privileges for the API roles.
-- A8 grants only SELECT, so the Data API stays read-only.
revoke all on table public.category from anon, authenticated;
revoke all on table public.products from anon, authenticated;
