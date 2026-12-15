-- CampusStore — Assignment 10: live-update tests (run with the Supabase MCP execute_sql tool).
-- After each change the category screen was reopened in the app. Every change was undone.
-- Results: docs/evidence/assignment-10/README.md

-- 1. Price change shows up after reopening Study Gear
update public.products set price = 479 where id = 12 returning id, name, price;
-- (app: /category/6 shows ₹479)
update public.products set price = 449 where id = 12 returning id, name, price;   -- restored

-- 2. A newly inserted product appears after reopening its category (category resolved by name)
insert into public.products (name, image, quantity, price, stock, category_id)
select 'A10 Test Pencil Pouch', 'https://placehold.co/400x400/2C3E66/FFD23F/png?text=Test+Pouch', '1 unit', 129, 5, id
from public.category where name = 'Study Gear'
returning id, name, price, category_id;
-- (app: /category/6 shows 4 items including the pouch)
delete from public.products where name = 'A10 Test Pencil Pouch' returning id, name;  -- removed

-- 3. Final state check
select c.name as category, count(p.id) as products,
       count(*) filter (where p.is_available is false) as hidden
from public.category c left join public.products p on p.category_id = c.id
group by c.id, c.name order by c.id;
