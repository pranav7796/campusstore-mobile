-- CampusStore — Assignment 7: seed the campus catalogue
-- Safe to re-run: "on conflict do nothing" skips rows that already exist
-- (category.name is unique; products are unique per (category_id, name)),
-- so running it twice never creates duplicates.
--
-- Products never use hard-coded category ids. Each product row looks up its
-- category id from the category NAME, because generated ids are not guaranteed
-- to be 1, 2, 3 … (a deleted or failed insert can leave gaps).
--
-- Images: Unsplash photos are the real images carried over from A5.
-- placehold.co images are TEMPORARY placeholders until a real photo is available.

-- ---------------------------------------------------------------------------
-- 1. Categories (6). "Lab Coats & Safety" is intentionally left without
--    products so the app can show its "valid but empty" state.
-- ---------------------------------------------------------------------------
insert into public.category (name, image) values
  ('Lecture Stationery',     'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400&h=300&fit=crop&q=70'),
  ('Late-Night Snacks',      'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&h=300&fit=crop&q=70'),
  ('Study Gear',             'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=300&fit=crop&q=70'),
  ('Bottles & Sippers',      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=300&fit=crop&q=70'),
  ('Hostel Room Essentials', 'https://images.unsplash.com/photo-1503602642458-232111445657?w=400&h=300&fit=crop&q=70'),
  ('Lab Coats & Safety',     'https://placehold.co/400x300/2C3E66/FFD23F/png?text=Lab+Safety') -- temporary placeholder
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Products (16). Counts per category: 3, 3, 3, 3, 4, 0
--    → several odd-count categories (3) to test the two-column grid later.
-- ---------------------------------------------------------------------------
insert into public.products (name, image, quantity, price, stock, category_id)
select p.name, p.image, p.quantity, p.price, p.stock, c.id
from (values
  -- Lecture Stationery (3)
  ('Ruled Notebook for Lecture Notes',           'https://images.unsplash.com/photo-1517842645767-c639042777db?w=400&h=400&fit=crop&q=70', '180 pages',     85.00, 120, 'Lecture Stationery'),
  ('Colour Pencil Set for Engineering Drawing',  'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&h=400&fit=crop&q=70', 'Set of 12',    120.00,  40, 'Lecture Stationery'),
  ('Spiral Sketch Pad',                          'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400&h=400&fit=crop&q=70', 'A4, 60 sheets', 150.00, 35, 'Lecture Stationery'),

  -- Late-Night Snacks (3)
  ('Masala Potato Chips',                        'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400&h=400&fit=crop&q=70', '90 g pack',     30.00, 200, 'Late-Night Snacks'),
  ('Choco-Chip Cookies from the Canteen Bakery', 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&h=400&fit=crop&q=70',  'Box of 6',      60.00,  50, 'Late-Night Snacks'),
  ('Roasted Peanut Chikki',                      'https://placehold.co/400x400/2C3E66/FFD23F/png?text=Peanut+Chikki',                       '100 g bar',     25.00,  80, 'Late-Night Snacks'), -- temporary placeholder

  -- Study Gear (3)
  ('Exam Clipboard with Pad',                    'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=400&fit=crop&q=70', '1 unit',        95.00,  60, 'Study Gear'),
  ('Wireless Mouse for Library Laptops',         'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop&q=70', '1 unit',       449.00,  25, 'Study Gear'),
  ('Over-Ear Headphones',                        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop&q=70', '1 unit',       899.00,  15, 'Study Gear'),

  -- Bottles & Sippers (3)
  ('Insulated Steel Bottle',                     'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop&q=70', '750 ml',       349.00,  45, 'Bottles & Sippers'),
  ('Packaged Drinking Water',                    'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop&q=70', '1 litre',       20.00, 300, 'Bottles & Sippers'),
  ('Tritan Sipper with Straw',                   'https://placehold.co/400x400/2C3E66/FFD23F/png?text=Sipper',                              '600 ml',       249.00,  30, 'Bottles & Sippers'), -- temporary placeholder

  -- Hostel Room Essentials (4)
  ('Wooden Study Stool',                         'https://images.unsplash.com/photo-1503602642458-232111445657?w=400&h=400&fit=crop&q=70', '1 unit',       799.00,  10, 'Hostel Room Essentials'),
  ('Canvas Laundry Tote',                        'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400&h=400&fit=crop&q=70',  '1 bag',        199.00,  40, 'Hostel Room Essentials'),
  ('LED Study Desk Lamp',                        'https://placehold.co/400x400/2C3E66/FFD23F/png?text=Desk+Lamp',                           '1 unit',       649.00,  20, 'Hostel Room Essentials'), -- temporary placeholder
  ('Foldable Clothes Drying Rack',               'https://placehold.co/400x400/2C3E66/FFD23F/png?text=Drying+Rack',                         '1 unit',       499.00,  12, 'Hostel Room Essentials')  -- temporary placeholder
) as p(name, image, quantity, price, stock, category_name)
-- Resolve the real generated id from the category name.
join public.category c on c.name = p.category_name
on conflict (category_id, name) do nothing;
