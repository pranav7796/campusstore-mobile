-- CampusStore — Assignment 7: SQL query exercises
-- Read-only queries except Q8, which updates exactly ONE product by name.
-- Results are recorded in docs/evidence/a7-query-results.md.

-- Q1a. List all categories
select id, name, image
from public.category
order by id;

-- Q1b. List all products
select id, name, quantity, price, category_id
from public.products
order by id;

-- Q2. Products belonging to one selected category (looked up by name, not a guessed id)
select p.id, p.name, p.price
from public.products p
where p.category_id = (select id from public.category where name = 'Study Gear')
order by p.name;

-- Q3. Case-insensitive partial name search: ILIKE ignores upper/lower case,
--     and % means "anything before/after".
select id, name, price
from public.products
where name ilike '%bottle%';

-- Q4. Products priced below ₹100, cheapest first
select id, name, price
from public.products
where price < 100
order by price asc;

-- Q5. All products sorted by ascending price
select id, name, price
from public.products
order by price asc, name;

-- Q6. JOIN: show each product next to its category name
select p.id, p.name as product, c.name as category, p.price
from public.products p
join public.category c on c.id = p.category_id
order by c.name, p.name;

-- Q7. Count products per category, INCLUDING categories with no products.
--     LEFT JOIN keeps every category; count(p.id) counts only real product rows,
--     so an empty category shows 0 instead of disappearing.
select c.name as category, count(p.id) as product_count
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.name;

-- Q8 safety check: fingerprint every OTHER row before the update. Run it again
--     after the update; an identical md5 proves no other row was changed.
select md5(string_agg(p::text, '|' order by id)) as other_rows_fingerprint, count(*) as other_rows
from public.products p
where name <> 'Roasted Peanut Chikki';

-- Q8 before: the row we are about to change
select id, name, image from public.products where name = 'Roasted Peanut Chikki';

-- Q8. Targeted update: change ONE product's image. The WHERE clause matches a
--     single unique name, so no other row is touched. RETURNING shows the changed row.
update public.products
set image = 'https://placehold.co/400x400/1F7A4D/FFFFFF/png?text=Peanut+Chikki'
where name = 'Roasted Peanut Chikki'
returning id, name, image;

-- Q8 verify: read the row back
select id, name, image
from public.products
where name = 'Roasted Peanut Chikki';
