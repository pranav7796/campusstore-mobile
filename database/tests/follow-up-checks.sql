-- Follow-up checks run after A10 (2026-12-15), when the remaining TODO items were completed.

-- 1. A7 manual Table Editor insert: the row was added through the dashboard UI (not SQL); this only verifies it.
select p.id, p.name, p.image, p.quantity, p.price, p.category_id, c.name as category, p.stock, p.is_available
from public.products p
join public.category c on c.id = p.category_id
where p.name = 'Yellow Highlighter Set';

select c.name, count(p.id) as products
from public.category c
left join public.products p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- 2. "Automatically expose new tables" setting: default privileges that new tables in public will get.
--    Run before and after turning the setting off in Integrations -> Data API -> Settings.
select pg_get_userbyid(defaclrole) as owner, defaclobjtype as type, defaclacl::text as acl
from pg_default_acl
where defaclnamespace = 'public'::regnamespace
order by 1, 2;
